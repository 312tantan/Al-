"""
实验记录持久化
"""
import json
from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from models import ExperimentRecord, User


def record_to_dict(rec: ExperimentRecord, include_student: bool = False) -> dict[str, Any]:
    try:
        result = json.loads(rec.detection_json)
    except json.JSONDecodeError:
        result = {}
    data = {
        "id": rec.record_id,
        "timestamp": rec.created_at.isoformat() if rec.created_at else "",
        "type": "detection",
        "result": result,
        "filename": rec.filename,
        "notes": rec.notes,
        "report_status": rec.report_status or "none",
        "report_submitted_at": (
            rec.report_submitted_at.isoformat() if rec.report_submitted_at else None
        ),
        "chat_summary": rec.chat_summary,
    }
    if include_student and rec.student:
        data["student"] = {
            "id": rec.student.id,
            "username": rec.student.username,
            "display_name": rec.student.display_name or rec.student.username,
        }
    return data


async def create_record(
    db: AsyncSession,
    student_id: int,
    record_id: str,
    detection_result: dict,
    filename: Optional[str] = None,
) -> ExperimentRecord:
    rec = ExperimentRecord(
        record_id=record_id,
        student_id=student_id,
        filename=filename,
        detection_json=json.dumps(detection_result, ensure_ascii=False),
    )
    db.add(rec)
    await db.flush()
    return rec


async def get_record_by_uuid(db: AsyncSession, record_id: str) -> Optional[ExperimentRecord]:
    result = await db.execute(
        select(ExperimentRecord)
        .where(ExperimentRecord.record_id == record_id)
        .options(selectinload(ExperimentRecord.student))
    )
    return result.scalar_one_or_none()


async def list_records_for_student(db: AsyncSession, student_id: int, limit: int = 50) -> list[dict]:
    result = await db.execute(
        select(ExperimentRecord)
        .where(ExperimentRecord.student_id == student_id)
        .order_by(ExperimentRecord.created_at.desc())
        .limit(limit)
    )
    return [record_to_dict(r) for r in result.scalars().all()]


async def list_records_all(db: AsyncSession, limit: int = 100) -> list[dict]:
    result = await db.execute(
        select(ExperimentRecord)
        .options(selectinload(ExperimentRecord.student))
        .order_by(ExperimentRecord.created_at.desc())
        .limit(limit)
    )
    return [record_to_dict(r, include_student=True) for r in result.scalars().all()]


async def update_chat_summary(db: AsyncSession, record_id: str, summary: str) -> None:
    result = await db.execute(
        select(ExperimentRecord).where(ExperimentRecord.record_id == record_id)
    )
    rec = result.scalar_one_or_none()
    if rec:
        rec.chat_summary = summary[:2000] if summary else None


async def update_report_content(db: AsyncSession, record_id: str, content: str) -> bool:
    result = await db.execute(
        select(ExperimentRecord).where(ExperimentRecord.record_id == record_id)
    )
    rec = result.scalar_one_or_none()
    if not rec:
        return False
    text = content.strip()
    rec.notes = text if text else None
    if text and rec.report_status != "submitted":
        rec.report_status = "draft"
    if not text and rec.report_status != "submitted":
        rec.report_status = "none"
    return True


async def submit_report(db: AsyncSession, record_id: str, content: str) -> bool:
    result = await db.execute(
        select(ExperimentRecord).where(ExperimentRecord.record_id == record_id)
    )
    rec = result.scalar_one_or_none()
    if not rec:
        return False
    text = content.strip()
    if len(text) < 80:
        return False
    rec.notes = text
    rec.report_status = "submitted"
    rec.report_submitted_at = datetime.now(timezone.utc)
    return True
