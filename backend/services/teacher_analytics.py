"""
教师端学情统计与图表数据（真实统计 + 演示用虚拟序列）
"""
from __future__ import annotations

import json
from collections import Counter, defaultdict
from datetime import datetime, timedelta
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from models import ExperimentRecord, User

# 演示用虚拟数据标记
MOCK_NOTE = "部分图表含演示虚拟数据，正式开课后将逐步切换为全量真实统计。"


def _mock_submission_histogram() -> list[dict[str, Any]]:
    """报告提交量直方图（按日期，虚拟）"""
    base = datetime.now().date()
    return [
        {
            "date": (base - timedelta(days=6 - i)).strftime("%m-%d"),
            "count": c,
        }
        for i, c in enumerate([2, 5, 8, 12, 9, 15, 11])
    ]


def _mock_weekly_activity() -> list[dict[str, Any]]:
    """每周实训活跃度折线（虚拟）"""
    return [
        {"week": "第1周", "detections": 18, "chats": 42},
        {"week": "第2周", "detections": 24, "chats": 56},
        {"week": "第3周", "detections": 31, "chats": 68},
        {"week": "第4周", "detections": 28, "chats": 61},
        {"week": "第5周", "detections": 35, "chats": 74},
    ]


def _mock_fish_pie() -> list[dict[str, Any]]:
    """识别鱼种占比扇形图（虚拟）"""
    return [
        {"name": "草鱼", "value": 28},
        {"name": "鲢鱼", "value": 22},
        {"name": "鳙鱼", "value": 18},
        {"name": "青鱼", "value": 15},
        {"name": "鲫鱼", "value": 17},
    ]


def _mock_report_status_pie(submitted: int, draft: int, none: int) -> list[dict[str, Any]]:
    """报告状态扇形：真实计数 + 虚拟未开始"""
    items = []
    if submitted:
        items.append({"name": "已提交", "value": submitted})
    if draft:
        items.append({"name": "草稿", "value": draft})
    # 虚拟：未开始实训的学生占位
    pending_mock = max(8 - submitted - draft, 3)
    items.append({"name": "未提交（演示）", "value": pending_mock})
    return items


def _build_real_submission_histogram(records: list[ExperimentRecord]) -> list[dict[str, Any]]:
    counter: Counter[str] = Counter()
    for rec in records:
        if rec.report_status != "submitted" or not rec.report_submitted_at:
            continue
        key = rec.report_submitted_at.strftime("%m-%d")
        counter[key] += 1
    if not counter:
        return []
    return [{"date": k, "count": v} for k, v in sorted(counter.items())]


def _build_real_fish_distribution(records: list[ExperimentRecord]) -> list[dict[str, Any]]:
    counter: Counter[str] = Counter()
    for rec in records:
        try:
            data = json.loads(rec.detection_json)
            name = data.get("top1", {}).get("name_cn")
            if name:
                counter[name] += 1
        except json.JSONDecodeError:
            pass
    if not counter:
        return []
    return [{"name": k, "value": v} for k, v in counter.most_common(8)]


async def build_teacher_analytics(db: AsyncSession) -> dict[str, Any]:
    students_result = await db.execute(
        select(User).where(User.role == "student")
    )
    students = list(students_result.scalars().all())
    student_total = len(students)

    records_result = await db.execute(
        select(ExperimentRecord).options(selectinload(ExperimentRecord.student))
    )
    records = list(records_result.scalars().all())

    submitted = [r for r in records if r.report_status == "submitted"]
    drafts = [r for r in records if r.report_status == "draft"]
    submitted_count = len(submitted)
    draft_count = len(drafts)

    submitted_student_ids = {r.student_id for r in submitted}
    submit_rate = (
        round(len(submitted_student_ids) / student_total * 100, 1)
        if student_total
        else 0.0
    )

    real_hist = _build_real_submission_histogram(records)
    real_fish = _build_real_fish_distribution(records)

    return {
        "success": True,
        "summary": {
            "student_total": student_total,
            "experiment_total": len(records),
            "report_submitted": submitted_count,
            "report_draft": draft_count,
            "submit_rate_percent": submit_rate,
            "note": MOCK_NOTE,
        },
        "charts": {
            "submission_histogram": {
                "title": "实验报告提交量（按日）",
                "data": real_hist if len(real_hist) >= 2 else _mock_submission_histogram(),
                "is_mock": len(real_hist) < 2,
            },
            "weekly_activity_line": {
                "title": "每周实训活跃度",
                "data": _mock_weekly_activity(),
                "is_mock": True,
            },
            "fish_species_pie": {
                "title": "识别鱼种分布",
                "data": real_fish if real_fish else _mock_fish_pie(),
                "is_mock": not real_fish,
            },
            "report_status_pie": {
                "title": "报告提交状态",
                "data": _mock_report_status_pie(
                    submitted_count, draft_count, max(student_total - submitted_count, 0)
                ),
                "is_mock": submitted_count == 0 and draft_count == 0,
            },
        },
    }
