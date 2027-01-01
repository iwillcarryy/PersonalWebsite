"""数据访问层：想法记录的读写。"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from ...infra.database import connect


def insert_idea(
    *,
    content: str,
    category: Optional[str],
    nickname: Optional[str],
    contact: Optional[str],
    ip_hash: str,
    ua: str,
) -> int:
    created_at = datetime.now().astimezone().isoformat(timespec="seconds")
    conn = connect()
    try:
        cur = conn.execute(
            "INSERT INTO ideas (content, category, nickname, contact, ip_hash, ua, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (content, category, nickname, contact, ip_hash, ua, created_at),
        )
        conn.commit()
        return int(cur.lastrowid or 0)
    finally:
        conn.close()
