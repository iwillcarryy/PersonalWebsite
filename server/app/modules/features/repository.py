"""功能开关：只保存被手动改动过的开关，库里没有记录即视为开放。"""
from __future__ import annotations

from typing import Dict

from ...core import clock
from ...infra.database import connect


def list_overrides() -> Dict[str, bool]:
    """返回所有被显式设置过的开关（key -> 是否开放）。"""
    conn = connect()
    try:
        rows = conn.execute("SELECT key, enabled FROM feature_flags").fetchall()
        return {row["key"]: bool(row["enabled"]) for row in rows}
    finally:
        conn.close()


def set_override(key: str, enabled: bool) -> None:
    conn = connect()
    try:
        conn.execute(
            """
            INSERT INTO feature_flags (key, enabled, updated_at) VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at
            """,
            (key, 1 if enabled else 0, clock.stamp()),
        )
        conn.commit()
    finally:
        conn.close()
