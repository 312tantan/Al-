"""
配置管理模块
"""
import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv

# 无论从哪一级目录启动，都加载 backend/.env（utf-8-sig 避免 Windows 记事本保存的 BOM 导致变量名错乱）
_BACKEND_DIR = Path(__file__).resolve().parent
_env_path = _BACKEND_DIR / ".env"
try:
    load_dotenv(_env_path, encoding="utf-8-sig")
except OSError:
    load_dotenv(_env_path)


def _clean_env_secret(value: Optional[str]) -> str:
    """去掉空格、BOM、首尾引号，避免 .env 格式问题导致密钥未被识别。"""
    if value is None:
        return ""
    s = value.strip().lstrip("\ufeff").strip()
    if len(s) >= 2 and s[0] == s[-1] and s[0] in ("'", '"'):
        s = s[1:-1].strip()
    return s


def _clean_env_url(value: Optional[str], default: str) -> str:
    raw = _clean_env_secret(value or default)
    return raw.rstrip("/")


def _normalize_deepseek_base(url: str) -> str:
    """DeepSeek OpenAI 兼容接口应为 .../v1；若 .env 写成 https://api.deepseek.com 则自动补 /v1。"""
    u = url.strip().rstrip("/")
    if u in ("https://api.deepseek.com", "http://api.deepseek.com"):
        return "https://api.deepseek.com/v1"
    return u


class Settings:
    # DeepSeek API配置
    DEEPSEEK_API_KEY: str = _clean_env_secret(os.getenv("DEEPSEEK_API_KEY"))
    DEEPSEEK_BASE_URL: str = _normalize_deepseek_base(
        _clean_env_url(os.getenv("DEEPSEEK_BASE_URL"), "https://api.deepseek.com/v1")
    )
    
    # 备用模型配置
    OPENAI_API_KEY: str = _clean_env_secret(os.getenv("OPENAI_API_KEY"))
    OPENAI_BASE_URL: str = _clean_env_url(
        os.getenv("OPENAI_BASE_URL"), "https://api.openai.com/v1"
    )
    
    # 服务配置
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"
    
    # 数据库与认证
    _default_db = (_BACKEND_DIR / "data" / "app.db").resolve()
    DATABASE_URL: str = _clean_env_secret(os.getenv("DATABASE_URL")) or (
        f"sqlite+aiosqlite:///{_default_db.as_posix()}"
    )
    JWT_SECRET: str = _clean_env_secret(os.getenv("JWT_SECRET")) or "change-me-in-production-aqua-demo"
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "10080"))  # 7 days

    # 文件上传配置
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE: int = 50 * 1024 * 1024  # 50MB
    ALLOWED_IMAGE_TYPES: list = ["image/jpeg", "image/png", "image/webp"]
    ALLOWED_VIDEO_TYPES: list = ["video/mp4", "video/avi", "video/mov"]

settings = Settings()
