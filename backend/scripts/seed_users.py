"""
初始化演示账号（在 backend 目录执行）:
  python scripts/seed_users.py
"""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from sqlalchemy import select

from auth_utils import hash_password
from database import AsyncSessionLocal, init_db
from models import User

DEMO_USERS = [
    ("teacher", "teacher123", "teacher", "张老师"),
    ("student1", "student123", "student", "学生甲"),
    ("student2", "student123", "student", "学生乙"),
]


async def seed():
    await init_db()
    async with AsyncSessionLocal() as db:
        for username, password, role, display_name in DEMO_USERS:
            existing = await db.execute(select(User).where(User.username == username))
            if existing.scalar_one_or_none():
                print(f"跳过已存在: {username}")
                continue
            db.add(
                User(
                    username=username,
                    password_hash=hash_password(password),
                    role=role,
                    display_name=display_name,
                )
            )
            print(f"创建用户: {username} ({role})")
        await db.commit()
    print("完成。演示账号：teacher/teacher123，student1/student123，student2/student123")


if __name__ == "__main__":
    asyncio.run(seed())
