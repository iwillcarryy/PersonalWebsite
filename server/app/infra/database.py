"""基础设施层：SQLite 连接与建表。"""
from __future__ import annotations

import sqlite3
from pathlib import Path

# server/app/infra/database.py -> server/data/
DATA_DIR = Path(__file__).resolve().parents[2] / "data"
DB_PATH = DATA_DIR / "ideas.db"


def connect() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """建表（幂等），在应用启动时调用。"""
    conn = connect()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS ideas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                category TEXT,
                nickname TEXT,
                contact TEXT,
                ip_hash TEXT,
                ua TEXT,
                created_at TEXT,
                status TEXT DEFAULT 'new'
            )
            """
        )
        conn.commit()
    finally:
        conn.close()
