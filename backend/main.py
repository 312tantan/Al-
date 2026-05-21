"""
渔科智教---AI 赋能水产养殖教学平台 - 后端服务
FastAPI主入口
"""
import os
import uuid
from contextlib import asynccontextmanager
from datetime import datetime
from typing import List, Optional

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from auth_utils import get_current_user, require_teacher
from config import settings
from database import get_db, init_db
from models import User
from routers.auth import router as auth_router
from services import fish_detector, llm_service, FISH_DATABASE
from services.experiment_store import (
    create_record,
    get_record_by_uuid,
    list_records_all,
    list_records_for_student,
    submit_report,
    update_chat_summary,
    update_report_content,
)
from services.teacher_analytics import build_teacher_analytics


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="渔科智教---AI 赋能水产养殖教学平台",
    description="渔科智教：AI 赋能水产养殖教学平台",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

from fastapi.responses import FileResponse

app.include_router(auth_router)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    fish_info: Optional[dict] = None
    provider: str = "deepseek"
    assistant_mode: str = Field(
        default="aquaculture",
        description="aquaculture=水产助手；lab=AI实训（水产+计算机视觉/通用AI）",
    )
    record_id: Optional[str] = None


class ChatResponse(BaseModel):
    success: bool
    content: str
    provider: str
    model: str
    error: Optional[str] = None


class ReportGenerateRequest(BaseModel):
    record_id: Optional[str] = None


class ReportSaveRequest(BaseModel):
    content: str = Field(default="", max_length=50000)


@app.get("/")
async def root():
    """API根路径"""
    return {
        "name": "渔科智教教学平台 API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/api/health",
            "detect": "/api/detect",
            "chat": "/api/chat",
            "fish_list": "/api/fish",
            "cases": "/api/cases"
        }
    }


@app.get("/api/health")
async def health_check():
    """健康检查（含 LLM 配置诊断，不包含密钥内容）"""
    key_len = len(settings.DEEPSEEK_API_KEY)
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "fish_detector": "ready",
            "llm_service": "ready",
            "deepseek_configured": bool(settings.DEEPSEEK_API_KEY),
            "deepseek_key_length": key_len,
            "deepseek_base_url": settings.DEEPSEEK_BASE_URL,
        },
    }


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    上传图片或视频文件
    """
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES + settings.ALLOWED_VIDEO_TYPES:
        raise HTTPException(
            status_code=400, 
            detail=f"不支持的文件类型: {file.content_type}"
        )
    
    file_id = str(uuid.uuid4())
    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"{file_id}.{ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)
    
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="文件大小超过限制(50MB)")
    
    with open(filepath, "wb") as f:
        f.write(content)
    
    return {
        "success": True,
        "file_id": file_id,
        "filename": filename,
        "content_type": file.content_type,
        "size": len(content)
    }


@app.post("/api/detect")
async def detect_fish(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    上传图片并识别鱼类（需登录，结果写入数据库）
    """
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="请上传图片文件，支持格式: JPG, PNG, WEBP",
        )

    content = await file.read()
    result = fish_detector.detect(content)

    if result["success"]:
        record_id = str(uuid.uuid4())
        await create_record(
            db,
            student_id=current_user.id,
            record_id=record_id,
            detection_result=result,
            filename=file.filename,
        )
        await db.commit()
        result["record_id"] = record_id

    return result


@app.post("/api/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    与AI助手对话（需登录）
    """
    messages = [{"role": m.role, "content": m.content} for m in request.messages]

    result = await llm_service.chat(
        messages=messages,
        fish_info=request.fish_info,
        provider=request.provider,
        assistant_mode=request.assistant_mode,
    )

    if result.get("success") and request.record_id:
        last_user = next(
            (m.content for m in reversed(request.messages) if m.role == "user"),
            "",
        )
        snippet = (last_user[:80] + "…") if len(last_user) > 80 else last_user
        summary = f"问：{snippet} | 答：{(result.get('content') or '')[:120]}"
        await update_chat_summary(db, request.record_id, summary)
        await db.commit()

    return ChatResponse(
        success=result.get("success", False),
        content=result.get("content", ""),
        provider=result.get("provider", "unknown"),
        model=result.get("model", "unknown"),
        error=result.get("error"),
    )


@app.get("/api/fish")
async def get_fish_list():
    """
    获取所有鱼类信息列表
    """
    fish_list = []
    for fish_id, info in FISH_DATABASE.items():
        fish_list.append({
            "id": fish_id,
            "name_cn": info["name_cn"],
            "name_en": info["name_en"],
            "scientific_name": info["scientific_name"],
            "description": info["description"]
        })
    return {"success": True, "data": fish_list}


@app.get("/api/fish/{fish_id}")
async def get_fish_detail(fish_id: str):
    """
    获取鱼类详细信息
    """
    info = fish_detector.get_fish_info(fish_id)
    if not info:
        raise HTTPException(status_code=404, detail="未找到该鱼类信息")
    return {"success": True, "data": info}


@app.get("/api/cases")
async def get_cases():
    """
    获取水产+AI案例列表
    """
    cases = {
        "enterprise_cases": [
            {
                "id": "case_001",
                "title": "阿里云ET农业大脑 - 智慧渔场",
                "company": "阿里巴巴",
                "description": "利用AI技术实现鱼塘水质监测、智能投喂、病害预警等功能，帮助养殖户降本增效。",
                "ai_technologies": ["计算机视觉", "物联网", "机器学习", "大数据分析"],
                "value": "养殖效率提升15%，饲料成本降低10%",
                "learning_point": "了解AI如何与传统养殖业结合，思考数据采集在智慧农业中的作用",
                "image": "/images/cases/alibaba_smart_farm.jpg"
            },
            {
                "id": "case_002", 
                "title": "海康威视 - 水产养殖智能监控",
                "company": "海康威视",
                "description": "基于视频AI的水产养殖监控系统，实现鱼群行为分析、异常预警、生物量估算等功能。",
                "ai_technologies": ["目标检测", "行为识别", "视频分析", "边缘计算"],
                "value": "24小时自动监控，减少人工巡塘成本60%",
                "learning_point": "研究计算机视觉在水下环境的特殊挑战，如光线、浑浊度影响",
                "image": "/images/cases/hikvision_aqua.jpg"
            },
            {
                "id": "case_003",
                "title": "恒润科技 - AI鱼类分拣系统",
                "company": "恒润科技",
                "description": "利用机器视觉技术实现鱼类自动分拣，按大小、品种、品质进行分级处理。",
                "ai_technologies": ["图像分类", "目标检测", "机械臂控制", "实时处理"],
                "value": "分拣效率提升5倍，准确率达98%以上",
                "learning_point": "探索AI在水产品加工环节的应用，理解实时性要求",
                "image": "/images/cases/fish_sorting.jpg"
            }
        ],
        "academic_achievements": [
            {
                "id": "academic_001",
                "title": "基于深度学习的鱼类识别研究",
                "institution": "中国海洋大学",
                "authors": "张某某等",
                "publication": "《水产学报》2024",
                "description": "提出了一种改进的ResNet网络用于鱼类图像识别，在公开数据集上达到95%以上准确率。",
                "ai_technologies": ["CNN", "ResNet", "迁移学习", "数据增强"],
                "contribution": "为鱼类自动识别提供了高效的深度学习解决方案",
                "learning_point": "学习深度学习在图像分类任务中的应用，理解模型优化方法"
            },
            {
                "id": "academic_002",
                "title": "水产养殖病害智能诊断系统",
                "institution": "浙江大学",
                "authors": "李某某等",
                "publication": "《农业工程学报》2023",
                "description": "构建了包含20种常见鱼病的图像数据集，开发了基于YOLOv5的病害检测系统。",
                "ai_technologies": ["YOLO", "目标检测", "数据集构建", "多类别分类"],
                "contribution": "填补了国内鱼类病害图像数据集的空白",
                "learning_point": "了解数据集构建的重要性，学习目标检测算法的应用"
            },
            {
                "id": "academic_003",
                "title": "基于多模态的水产养殖知识图谱",
                "institution": "华中农业大学",
                "authors": "王某某等",
                "publication": "《计算机应用》2024",
                "description": "整合文本、图像、传感器数据，构建水产养殖领域知识图谱，支持智能问答和决策支持。",
                "ai_technologies": ["知识图谱", "NLP", "多模态融合", "图神经网络"],
                "contribution": "为水产养殖智能决策提供知识支撑",
                "learning_point": "理解知识图谱在专业领域的应用价值"
            }
        ],
        "industry_significance": {
            "market_scale": "中国水产养殖产量连续30年世界第一，2023年产量超过5000万吨",
            "pain_points": [
                "传统养殖依赖经验，缺乏科学管理手段",
                "病害防治滞后，造成大量经济损失",
                "人工成本高，劳动力短缺问题突出",
                "水质监测不及时，影响养殖效益"
            ],
            "ai_opportunities": [
                "智能监测：实时感知水质、鱼群状态",
                "精准投喂：优化饲料投放，降低成本",
                "疾病预警：早期发现病害，减少损失",
                "生产决策：数据驱动的养殖管理"
            ],
            "career_prospects": [
                "智慧农业工程师",
                "水产养殖数据分析师",
                "农业AI产品经理",
                "水产物联网开发工程师"
            ]
        }
    }
    return {"success": True, "data": cases}


@app.get("/api/records/me")
async def get_my_records(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """学生：我的实验记录"""
    data = await list_records_for_student(db, current_user.id)
    return {"success": True, "data": data}


@app.get("/api/records")
async def get_records(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    教师：全部学生实验记录；学生：等同 /api/records/me
    """
    if current_user.role == "teacher":
        require_teacher(current_user)
        data = await list_records_all(db)
    else:
        data = await list_records_for_student(db, current_user.id)
    return {"success": True, "data": data}


@app.get("/api/records/{record_id}/report")
async def get_saved_report(
    record_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """获取已保存的实验报告正文"""
    rec = await get_record_by_uuid(db, record_id)
    if not rec:
        raise HTTPException(status_code=404, detail="实验记录不存在")
    if current_user.role != "teacher" and rec.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权访问该记录")
    return {
        "success": True,
        "record_id": record_id,
        "content": rec.notes or "",
        "report_status": rec.report_status or "none",
        "report_submitted_at": (
            rec.report_submitted_at.isoformat() if rec.report_submitted_at else None
        ),
        "updated": bool(rec.notes),
    }


@app.put("/api/records/{record_id}/report")
async def save_report(
    record_id: str,
    body: ReportSaveRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """保存学生撰写的实验报告"""
    rec = await get_record_by_uuid(db, record_id)
    if not rec:
        raise HTTPException(status_code=404, detail="实验记录不存在")
    if current_user.role != "teacher" and rec.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权修改该记录")
    ok = await update_report_content(db, record_id, body.content.strip())
    if not ok:
        raise HTTPException(status_code=404, detail="保存失败")
    await db.commit()
    return {
        "success": True,
        "record_id": record_id,
        "message": "实验报告草稿已保存",
        "report_status": "draft",
    }


@app.post("/api/records/{record_id}/report/submit")
async def submit_experiment_report(
    record_id: str,
    body: ReportSaveRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """学生正式提交实验报告（提交后教师可查看）"""
    if current_user.role == "teacher":
        raise HTTPException(status_code=403, detail="请使用学生账号提交报告")
    rec = await get_record_by_uuid(db, record_id)
    if not rec:
        raise HTTPException(status_code=404, detail="实验记录不存在")
    if rec.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权提交该记录")
    if len(body.content.strip()) < 80:
        raise HTTPException(
            status_code=400,
            detail="报告内容过短，请补充实验目的、过程与学习收获后再提交（不少于 80 字）",
        )
    ok = await submit_report(db, record_id, body.content)
    if not ok:
        raise HTTPException(status_code=400, detail="提交失败")
    await db.commit()
    rec = await get_record_by_uuid(db, record_id)
    return {
        "success": True,
        "record_id": record_id,
        "message": "实验报告已提交，教师可在「学生实验」中查看",
        "report_status": "submitted",
        "report_submitted_at": (
            rec.report_submitted_at.isoformat() if rec and rec.report_submitted_at else None
        ),
    }


@app.get("/api/teacher/analytics")
async def teacher_analytics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """教师：学情统计与图表数据"""
    require_teacher(current_user)
    return await build_teacher_analytics(db)


@app.post("/api/report")
async def generate_report(
    body: ReportGenerateRequest = ReportGenerateRequest(),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    生成实验报告（简化版）
    """
    record_id = body.record_id
    record = None
    if record_id:
        rec = await get_record_by_uuid(db, record_id)
        if rec:
            if current_user.role != "teacher" and rec.student_id != current_user.id:
                raise HTTPException(status_code=403, detail="无权访问该记录")
            from services.experiment_store import record_to_dict

            record = record_to_dict(rec)

    if record and record.get("result", {}).get("top1"):
        top1 = record["result"]["top1"]
        report = f"""# 渔科智教实训实验报告

## 实验时间
{record['timestamp']}

## 实验内容
鱼类图像识别与智能问答

## 识别结果
- 文件名：{record.get('filename', '未知')}
- 识别鱼种：{top1['name_cn']}
- 置信度：{top1['confidence']:.2%}

## 学习收获
（请填写你的学习心得）

## 思考问题
1. 该识别算法可能存在哪些局限性？
2. 如何提高识别的准确率？
3. AI技术在水产养殖中还有哪些应用场景？
"""
    else:
        report = """# 渔科智教实训实验报告

## 实验目的
学习AI在水产养殖中的应用，掌握鱼类识别与智能问答的基本流程。

## 实验步骤
1. 上传鱼类图片进行识别
2. 查看识别结果与置信度
3. 与AI助手进行互动问答
4. 学习相关养殖知识

## 思考问题
1. 计算机视觉技术如何应用于水产养殖？
2. 大模型在教学场景中有哪些优势？
3. 如何评估AI识别结果的可靠性？
"""
    
    return {"success": True, "report": report}


@app.get("/app")
async def serve_frontend():
    """提供前端页面"""
    return FileResponse(os.path.join(os.path.dirname(__file__), "static", "index.html"))

app.mount("/static", StaticFiles(directory=os.path.join(os.path.dirname(__file__), "static")), name="static")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
