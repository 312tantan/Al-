"""
异步数据库引擎与会话
"""
from pathlib import Path

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from config import settings

# 确保 SQLite 目录存在
if settings.DATABASE_URL.startswith("sqlite"):
    db_path = settings.DATABASE_URL.split("///")[-1]
    if db_path and not db_path.startswith(":"):
        Path(db_path).parent.mkdir(parents=True, exist_ok=True)

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


async def _migrate_report_columns(conn):
    """为已有 SQLite 库补充报告提交相关列"""
    from sqlalchemy import text

    def run(connection):
        rows = connection.execute(
            text("PRAGMA table_info(experiment_records)")
        ).fetchall()
        names = {r[1] for r in rows}
        if "report_status" not in names:
            connection.execute(
                text(
                    "ALTER TABLE experiment_records "
                    "ADD COLUMN report_status VARCHAR(16) DEFAULT 'none'"
                )
            )
        if "report_submitted_at" not in names:
            connection.execute(
                text(
                    "ALTER TABLE experiment_records "
                    "ADD COLUMN report_submitted_at DATETIME"
                )
            )
        connection.execute(
            text(
                "UPDATE experiment_records SET report_status = 'draft' "
                "WHERE notes IS NOT NULL AND TRIM(notes) != '' "
                "AND (report_status IS NULL OR report_status = 'none')"
            )
        )

    await conn.run_sync(run)


async def init_db():
    from models import ExperimentRecord, User  # noqa: F401

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await _migrate_report_columns(conn)
