"""集中式配置：从环境变量（可选 server/.env）读取。"""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

# server/app/core/config.py -> server/.env
_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


def _load_dotenv(path: Path) -> None:
    """极简 .env 加载器（无第三方依赖），已存在的环境变量优先。"""
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


@dataclass(frozen=True)
class Settings:
    feishu_webhook_url: str
    idea_salt: str
    ideas_per_min: int
    ideas_per_day: int
    admin_token: str


def _load() -> Settings:
    _load_dotenv(_ENV_FILE)
    return Settings(
        feishu_webhook_url=os.environ.get("FEISHU_WEBHOOK_URL", "").strip(),
        idea_salt=os.environ.get("IDEA_SALT", "personal-web-ideas-salt"),
        ideas_per_min=int(os.environ.get("IDEAS_PER_MIN", "3")),
        ideas_per_day=int(os.environ.get("IDEAS_PER_DAY", "20")),
        admin_token=os.environ.get("ADMIN_TOKEN", "").strip(),
    )


settings = _load()
