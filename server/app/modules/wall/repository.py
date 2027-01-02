"""数据访问层：展示墙（wall）读写。"""
from __future__ import annotations

import json
from datetime import datetime
from typing import List, Optional

from ...infra.database import connect


def upsert_best(
    *,
    feature: str,
    day: str,
    payload: dict,
    score: int,
    nickname: Optional[str],
    ip_hash: str,
    client_id: Optional[str],
    lower_better: bool = True,
) -> tuple[int, bool, int]:
    """同一访客当天只保留一行，分数取最优（由 lower_better 决定方向）。

    去重标识：优先用浏览器生成的 client_id，缺失时退回 ip_hash。
    返回 (行id, 本次是否刷新了最好成绩, 榜上当前分数)。
    """
    created_at = datetime.now().astimezone().isoformat(timespec="seconds")
    conn = connect()
    try:
        if client_id:
            row = conn.execute(
                "SELECT id, score FROM wall "
                "WHERE feature = ? AND day = ? AND client_id = ? AND status = 'live' "
                "ORDER BY score ASC LIMIT 1",
                (feature, day, client_id),
            ).fetchone()
        else:
            row = conn.execute(
                "SELECT id, score FROM wall "
                "WHERE feature = ? AND day = ? AND ip_hash = ? AND status = 'live' "
                "ORDER BY score ASC LIMIT 1",
                (feature, day, ip_hash),
            ).fetchone()

        if row is None:
            cur = conn.execute(
                "INSERT INTO wall (feature, day, payload, score, nickname, status, ip_hash, client_id, created_at) "
                "VALUES (?, ?, ?, ?, ?, 'live', ?, ?, ?)",
                (
                    feature,
                    day,
                    json.dumps(payload, ensure_ascii=False),
                    score,
                    nickname,
                    ip_hash,
                    client_id,
                    created_at,
                ),
            )
            conn.commit()
            return int(cur.lastrowid or 0), True, score

        existing_id = int(row["id"])
        existing_score = row["score"]
        improved = (
            existing_score is None
            or (score < int(existing_score) if lower_better else score > int(existing_score))
        )
        if improved:
            # 更好了：刷新分数与昵称
            conn.execute(
                "UPDATE wall SET score = ?, payload = ?, nickname = ? WHERE id = ?",
                (score, json.dumps(payload, ensure_ascii=False), nickname, existing_id),
            )
            conn.commit()
            return existing_id, True, score

        # 本次没超过最好成绩：保留原分数，仅更新昵称
        conn.execute("UPDATE wall SET nickname = ? WHERE id = ?", (nickname, existing_id))
        conn.commit()
        return existing_id, False, int(existing_score)
    finally:
        conn.close()


def list_today(feature: str, day: str, limit: int = 20, lower_better: bool = True) -> List[dict]:
    """今日榜单：lower_better 决定按 score 升序（越小越好）还是降序（越大越好）。"""
    order = "ASC" if lower_better else "DESC"
    conn = connect()
    try:
        rows = conn.execute(
            f"SELECT id, nickname, score, created_at FROM wall "
            f"WHERE feature = ? AND day = ? AND status = 'live' "
            f"ORDER BY score {order}, id ASC LIMIT ?",
            (feature, day, limit),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def today_scores(feature: str, day: str) -> List[int]:
    """今日全部成绩（用于计算名次与击败率）。"""
    conn = connect()
    try:
        rows = conn.execute(
            "SELECT score FROM wall "
            "WHERE feature = ? AND day = ? AND status = 'live' AND score IS NOT NULL",
            (feature, day),
        ).fetchall()
        return [int(r["score"]) for r in rows]
    finally:
        conn.close()


def delete_own(entry_id: int, ip_hash: str, day: str) -> int:
    """撤回：只能删自己（同一天、同一 ip_hash）的那条。"""
    conn = connect()
    try:
        cur = conn.execute(
            "DELETE FROM wall WHERE id = ? AND ip_hash = ? AND day = ?",
            (entry_id, ip_hash, day),
        )
        conn.commit()
        return cur.rowcount
    finally:
        conn.close()
