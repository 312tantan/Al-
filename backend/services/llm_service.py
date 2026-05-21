"""
大模型服务
对接DeepSeek及其他兼容OpenAI协议的模型
"""
import httpx
from typing import List, Dict, Optional
from config import settings

class LLMService:
    """大模型服务封装"""
    
    def __init__(self):
        self.deepseek_client = None
        self.current_provider = "deepseek"
    
    def _get_system_prompt(
        self,
        fish_info: Optional[dict] = None,
        assistant_mode: str = "aquaculture",
    ) -> str:
        """生成系统提示词。assistant_mode: aquaculture=仅水产；lab=水产+CV/AI实训"""
        if assistant_mode == "lab":
            base_prompt = """你是面向大学生的「渔科智教」实训助教（AI 赋能水产养殖教学平台），语气友好自然，支持多轮自由对话。本平台包含鱼类图像识别 Demo。

优先擅长的方向（按需展开，不必每次面面俱到）：
1. 水产养殖：鱼类识别结果解读、养殖技术、水质与投喂、常见疾病与防控等。
2. 计算机视觉与机器学习：图像分类流程、数据集与标注、训练/验证划分、数据增强、CNN、迁移学习与微调、常见损失与优化思路、分类指标与混淆矩阵、过拟合与正则化、推理与部署入门等。
3. 其他学习与常识问题：只要合规、安全，你可以像普通助教一样作答；若话题与课堂无关，简短回应后可自然带回学习场景，但不要生硬拒绝正常闲聊。

回答要求：
- 条理清晰；复杂内容可分步骤或小标题。
- 若对话中有鱼类识别上下文，用户问到相关内容时优先结合该鱼种。
- 涉及诊疗处方、法律或高风险操作建议时，标明仅供参考并建议咨询专业人士或权威资料。"""
        else:
            base_prompt = """你是一个专业的水产养殖AI助手，专门为大学生提供水产养殖相关的教学指导。

你的职责包括：
1. 解答鱼类识别相关问题
2. 提供养殖技术指导
3. 讲解水产养殖的科学原理
4. 介绍水产养殖行业的发展现状

回答要求：
- 语言通俗易懂，适合大学生学习
- 内容准确、有教育意义
- 适当引导学生思考
- 可以推荐相关学习资源"""
        
        if fish_info:
            fish_context = f"""

当前识别到的鱼类信息：
- 中文名：{fish_info.get('name_cn', '未知')}
- 英文名：{fish_info.get('name_en', '未知')}
- 学名：{fish_info.get('scientific_name', '未知')}
- 简介：{fish_info.get('description', '')}
- 栖息环境：{fish_info.get('habitat', '')}
- 食性：{fish_info.get('diet', '')}
- 适宜水温：{fish_info.get('temperature', '')}
- 常见疾病：{', '.join(fish_info.get('diseases', []))}
- 养殖建议：{fish_info.get('farming_tips', '')}

请基于以上识别结果，回答用户的问题。如果用户没有具体问题，请主动介绍这种鱼的特点和养殖要点。"""
            return base_prompt + fish_context
        
        return base_prompt
    
    async def chat(
        self,
        messages: List[Dict[str, str]],
        fish_info: Optional[dict] = None,
        provider: str = "deepseek",
        assistant_mode: str = "aquaculture",
    ) -> dict:
        """
        调用大模型进行对话
        
        Args:
            messages: 对话历史
            fish_info: 识别到的鱼类信息（可选）
            provider: 模型提供商
            assistant_mode: aquaculture | lab（实训页启用 lab 以支持 CV/AI 问答）
            
        Returns:
            模型回复
        """
        mode = assistant_mode if assistant_mode in ("aquaculture", "lab") else "aquaculture"
        system_prompt = self._get_system_prompt(fish_info, assistant_mode=mode)
        
        full_messages = [{"role": "system", "content": system_prompt}] + messages
        
        if provider == "deepseek" and settings.DEEPSEEK_API_KEY:
            result = await self._call_deepseek(full_messages)
            if result.get("success"):
                return result
            # 已配置密钥时不再静默回退 Mock，便于排查密钥/欠费/网络等问题
            return {
                "success": False,
                "content": "",
                "provider": "deepseek",
                "model": "deepseek-chat",
                "error": result.get("error", "DeepSeek 调用失败"),
            }
        if provider == "openai" and settings.OPENAI_API_KEY:
            result = await self._call_openai(full_messages)
            if result.get("success"):
                return result
            return {
                "success": False,
                "content": "",
                "provider": "openai",
                "model": "gpt-3.5-turbo",
                "error": result.get("error", "OpenAI 兼容接口调用失败"),
            }
        return self._mock_response(messages, fish_info, assistant_mode=mode)
    
    async def _call_deepseek(self, messages: List[Dict[str, str]]) -> dict:
        """调用DeepSeek API"""
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(
                    f"{settings.DEEPSEEK_BASE_URL}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "deepseek-chat",
                        "messages": messages,
                        "temperature": 0.75,
                        "max_tokens": 4096,
                    },
                )
                
                if response.status_code == 200:
                    data = response.json()
                    try:
                        content = data["choices"][0]["message"]["content"]
                    except (KeyError, IndexError, TypeError):
                        return {
                            "success": False,
                            "error": f"DeepSeek 返回格式异常: {str(data)[:400]}",
                        }
                    return {
                        "success": True,
                        "content": content,
                        "provider": "deepseek",
                        "model": "deepseek-chat",
                    }
                err_detail = response.text[:800] if response.text else ""
                return {
                    "success": False,
                    "error": f"DeepSeek HTTP {response.status_code}: {err_detail}".strip(),
                }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def _call_openai(self, messages: List[Dict[str, str]]) -> dict:
        """调用OpenAI兼容API"""
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(
                    f"{settings.OPENAI_BASE_URL}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": messages,
                        "temperature": 0.7,
                        "max_tokens": 2000
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    try:
                        content = data["choices"][0]["message"]["content"]
                    except (KeyError, IndexError, TypeError):
                        return {
                            "success": False,
                            "error": f"接口返回格式异常: {str(data)[:400]}",
                        }
                    return {
                        "success": True,
                        "content": content,
                        "provider": "openai",
                        "model": "gpt-3.5-turbo",
                    }
                err_detail = response.text[:800] if response.text else ""
                return {
                    "success": False,
                    "error": f"HTTP {response.status_code}: {err_detail}".strip(),
                }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _lab_mock_keyword_reply(self, um: str) -> Optional[str]:
        """实训 Mock：按关键词返回 CV/AI 短答复；不匹配则返回 None。"""
        if any(k in um for k in ("卷积", "CNN", "神经网络", "cnn")):
            return """**卷积神经网络（CNN）** 是图像分类中最常用的架构之一。

**核心思想：**
- **卷积层**：用小型滤波器在图像上滑动提取局部特征（边缘、纹理、形状等）。
- **池化层**：降低空间尺寸，增强平移不变性并减少计算量。
- **堆叠加深**：浅层偏纹理，深层偏语义，最终通过全连接或全局池化输出类别概率。

**与本实训的联系：**
鱼类识别 Demo 本质是多类别图像分类：输入照片 → 模型输出各类别置信度（如 Top-3）。

**可延伸思考：**
- 数据量不足时可尝试迁移学习（如在 ImageNet 预训练骨干上微调）。
- 关注过拟合：可用 dropout、权重衰减、更多样本或数据增强缓解。"""
        if any(k in um for k in ("迁移学习", "微调", "fine-tune", "预训练")):
            return """**迁移学习**指将在大规模数据（或相关任务）上学到的表示，迁移到目标任务上。

**常见做法：**
1. **冻结骨干**：固定预训练 CNN 前几层，只训练末尾分类头 —— 适合数据较少。
2. **端到端微调**：较小学习率更新全部或部分层 —— 数据充足时往往效果更好。
3. **注意**：水产鱼类与自然图像分布可能不同，微调前建议观察验证集表现。

**与本实训：** Demo 若为「少样本鱼种」，迁移学习通常是首选策略。"""
        if any(k in um for k in ("数据增强", "增强", "标注", "数据集")):
            return """**数据与标注**决定了 CV 模型的上限。

**数据集：** 收集同类场景照片（角度、光照、背景多变），划分训练/验证/测试集，避免泄漏（如同一条鱼的复制贴在多个集合）。

**标注：** 多类别分类需每张图一个类别标签；质量控制很重要（错误标注会直接拉低上限）。

**数据增强：** 随机裁剪、翻转、色彩抖动等可缓解过拟合，但不要引入不真实变换（如水产场景慎用过度失真）。

**实训建议：** 记录类别不平衡情况，必要时用过采样、类权重或 focal loss 等策略。"""
        if any(k in um for k in ("准确率", "精确率", "召回", "F1", "混淆", "Top-", "置信度")):
            return """**分类模型常用指标：**

- **准确率**：预测正确的样本占比；类别不平衡时可能「虚高」。
- **精确率 / 召回率**：分别关注「预测为正有多少真」与「真阳性抓全了吗」；可用 **F1** 折中。
- **混淆矩阵**：看哪些类别互相混淆，指导补数据或改模型。
- **Top-K 准确率**：真实类别出现在模型概率最高的 K 个类别中即算对；适合候选较多的场景。
- **置信度**：输出概率反映模型「自认为」的确定性，不等于真实可靠性，需校准与人工复核。

**与本实训：** 界面展示的 Top-3 即是一种可解释的候选列表。"""
        if any(k in um for k in ("深度学习", "机器学习", "训练", "推理")):
            return """**机器学习 vs 深度学习（简述）：**
- **机器学习**：手工或传统特征 + 分类器；深度学习则用网络自动学习层次特征。
- **训练**：用标注数据最小化损失函数（如交叉熵），通过反向传播更新参数。
- **推理**：固定权重对新图像前向计算得到预测；关注延迟、吞吐与部署环境（CPU/GPU/边缘端）。

**与本实训：** 鱼类识别是典型监督学习图像分类；可先理解「数据—模型—损失—优化」四要素。"""
        if "水温" in um:
            return """水温是水产养殖中最重要的环境因子之一。

**不同鱼类的适宜水温：**
- 草鱼：20-28°C，最适25-30°C
- 鲢鱼：15-30°C，最适23-28°C
- 鳙鱼：18-30°C，最适25-30°C
- 青鱼：15-30°C，最适22-28°C
- 鲫鱼：15-30°C，耐低温能力强

**水温管理建议：**
1. 夏季高温时注意增氧和换水
2. 冬季可适当加深水位保温
3. 使用智能传感器实时监测水温
4. 根据水温调整投喂量"""
        if "疾病" in um or "病" in um:
            return """鱼类疾病防治是水产养殖的重要环节。

**常见疾病类型：**
1. **细菌性疾病**：烂鳃病、肠炎病、赤皮病
2. **病毒性疾病**：草鱼出血病、鲤春病毒血症
3. **寄生虫病**：车轮虫病、小瓜虫病、锚头鳋病

**预防措施：**
- 保持水质清洁，定期换水
- 合理投喂，避免残饵污染
- 定期消毒，控制病原密度
- 选用优质苗种，提高抗病力

**与 AI：** 计算机视觉可用于体表病灶或行为异常的辅助观察（生产环境需合规与兽医把关）。"""
        return None

    def _mock_response(
        self,
        messages: List[Dict[str, str]],
        fish_info: Optional[dict] = None,
        assistant_mode: str = "aquaculture",
    ) -> dict:
        """
        模拟回复（Demo模式或API不可用时）
        """
        user_message = messages[-1]["content"] if messages else ""
        um = user_message

        def fish_detail_reply() -> str:
            name = fish_info.get("name_cn", "这种鱼")
            return f"""根据图片识别结果，这是一条**{name}**（{fish_info.get('name_en', '')}）。

**基本信息：**
{fish_info.get('description', '')}

**生态习性：**
- 栖息环境：{fish_info.get('habitat', '')}
- 食性特点：{fish_info.get('diet', '')}
- 适宜水温：{fish_info.get('temperature', '')}

**养殖要点：**
{fish_info.get('farming_tips', '')}

**常见疾病预防：**
需要注意防治{', '.join(fish_info.get('diseases', ['常见鱼病']))}等疾病。

**学习思考：**
作为水产养殖专业的学生，你可以思考以下问题：
1. 这种鱼的养殖模式有哪些优化空间？
2. 如何通过水质管理提高养殖效益？
3. AI技术在鱼类识别中的应用前景如何？

有什么具体问题可以继续问我！"""

        if assistant_mode == "lab":
            lr = self._lab_mock_keyword_reply(um)
            if lr is not None:
                prefix = (
                    f"（当前识别：**{fish_info.get('name_cn', '该鱼种')}**）\n\n"
                    if fish_info
                    else ""
                )
                response = prefix + lr
            elif fish_info:
                response = fish_detail_reply()
            else:
                response = """你好！我是 **AI 实训助教**（水产养殖 + 计算机视觉 / AI）。

我可以帮助你：
1. **鱼类与养殖**：识别结果解读、养殖管理、疾病防控等
2. **CV / AI 概念**：图像分类流程、CNN、迁移学习、数据增强、评测指标、训练与推理等
3. **串联思考**：例如「如何把识别置信度用于质检管线」「小样本鱼种如何建模」

请直接提问，或上传图片识别后再深入讨论！"""

        elif fish_info:
            response = fish_detail_reply()

        else:
            if "水温" in um:
                response = """水温是水产养殖中最重要的环境因子之一。

**不同鱼类的适宜水温：**
- 草鱼：20-28°C，最适25-30°C
- 鲢鱼：15-30°C，最适23-28°C
- 鳙鱼：18-30°C，最适25-30°C
- 青鱼：15-30°C，最适22-28°C
- 鲫鱼：15-30°C，耐低温能力强

**水温管理建议：**
1. 夏季高温时注意增氧和换水
2. 冬季可适当加深水位保温
3. 使用智能传感器实时监测水温
4. 根据水温调整投喂量"""
            elif "疾病" in um or "病" in um:
                response = """鱼类疾病防治是水产养殖的重要环节。

**常见疾病类型：**
1. **细菌性疾病**：烂鳃病、肠炎病、赤皮病
2. **病毒性疾病**：草鱼出血病、鲤春病毒血症
3. **寄生虫病**：车轮虫病、小瓜虫病、锚头鳋病

**预防措施：**
- 保持水质清洁，定期换水
- 合理投喂，避免残饵污染
- 定期消毒，控制病原密度
- 选用优质苗种，提高抗病力

**AI辅助诊断：**
未来可以通过计算机视觉技术，实现鱼类疾病的早期识别和预警。"""
            else:
                response = """你好！我是水产养殖AI助手。

我可以帮助你：
1. **鱼类识别**：上传图片识别鱼的种类
2. **养殖指导**：提供养殖技术和管理建议
3. **疾病防治**：解答鱼病相关问题
4. **行业知识**：介绍水产养殖的发展趋势

请上传一张鱼类图片，或者直接向我提问！"""

        return {
            "success": True,
            "content": response,
            "provider": "mock",
            "model": "demo-mode"
        }


llm_service = LLMService()
