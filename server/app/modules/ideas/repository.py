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


def list_ideas(limit: int = 200, status: Optional[str] = None) -> list[dict]:
    conn = connect()
    try:
        sql = (
            "SELECT id, created_at, category, nickname, contact, content, status "
            "FROM ideas {where} ORDER BY id DESC LIMIT ?"
        ).format(where="WHERE status = ?" if status else "")
        params = (status, limit) if status else (limit,)
        rows = conn.execute(sql, params).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def set_idea_status(idea_id: int, status: str) -> None:
    conn = connect()
    try:
        conn.execute("UPDATE ideas SET status = ? WHERE id = ?", (status, idea_id))
        conn.commit()
    finally:
        conn.close()


def delete_idea(idea_id: int) -> None:
    conn = connect()
    try:
        conn.execute("DELETE FROM ideas WHERE id = ?", (idea_id,))
        conn.commit()
    finally:
        conn.close()
