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
        # 展示墙（排行榜）：仅存"公开安全"的字段，默认匿名
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS wall (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                feature TEXT NOT NULL,
                day TEXT NOT NULL,
                payload TEXT NOT NULL,
                score INTEGER,
                nickname TEXT,
                status TEXT DEFAULT 'live',
                ip_hash TEXT,
                client_id TEXT,
                created_at TEXT
            )
            """
        )
        # 兼容已存在的旧库：补 client_id 列（按浏览器去重）
        try:
            conn.execute("ALTER TABLE wall ADD COLUMN client_id TEXT")
        except Exception:
            pass
        conn.execute("CREATE INDEX IF NOT EXISTS idx_wall_feature_day ON wall (feature, day)")
        # 访问统计：每次浏览一行（PV），visitor 为去重标识（UV 用）
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS visits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                day TEXT NOT NULL,
                path TEXT NOT NULL,
                visitor TEXT NOT NULL,
                referrer TEXT,
                ip TEXT,
                region TEXT,
                created_at TEXT
            )
            """
        )
        # 兼容旧库：补 ip / region 列
        try:
            conn.execute("ALTER TABLE visits ADD COLUMN ip TEXT")
        except Exception:
            pass
        try:
            conn.execute("ALTER TABLE visits ADD COLUMN region TEXT")
        except Exception:
            pass
        conn.execute("CREATE INDEX IF NOT EXISTS idx_visits_day ON visits (day)")
        # 功能开关：只保存被手动改动过的项，没有记录视为开放
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS feature_flags (
                key TEXT PRIMARY KEY,
                enabled INTEGER NOT NULL DEFAULT 1,
                updated_at TEXT
            )
            """
        )
        conn.commit()
    finally:
        conn.close()
