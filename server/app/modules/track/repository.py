"""数据访问层：访问记录（visits）读写与每日聚合。"""
from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import List, Optional

from ...infra.database import connect


def insert_visit(
    *,
    day: str,
    path: str,
    visitor: str,
    referrer: str,
    ip: Optional[str],
    region: Optional[str],
) -> None:
    created_at = datetime.now().astimezone().isoformat(timespec="seconds")
    conn = connect()
    try:
        conn.execute(
            "INSERT INTO visits (day, path, visitor, referrer, ip, region, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (day, path, visitor, referrer, ip, region, created_at),
        )
        conn.commit()
    finally:
        conn.close()


def daily_stats(days: int) -> List[dict]:
    """返回最近 days 天每天的 PV / UV（按日期升序）。"""
    conn = connect()
    try:
        rows = conn.execute(
            "SELECT day, COUNT(*) AS pv, COUNT(DISTINCT visitor) AS uv "
            "FROM visits GROUP BY day ORDER BY day DESC LIMIT ?",
            (days,),
        ).fetchall()
        return [dict(r) for r in rows][::-1]
    finally:
        conn.close()


def region_stats(days: int) -> List[dict]:
    """最近 days 天各地区访客（去重）与浏览量。"""
    cutoff = (date.today() - timedelta(days=days)).isoformat()
    conn = connect()
    try:
        rows = conn.execute(
            "SELECT COALESCE(region, '未知') AS region, COUNT(*) AS pv, "
            "COUNT(DISTINCT visitor) AS uv FROM visits WHERE day >= ? "
            "GROUP BY region ORDER BY uv DESC LIMIT 20",
            (cutoff,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def recent_visits(limit: int) -> List[dict]:
    """最近若干条访问明细：时间 / 路径 / IP(脱敏) / 地区。"""
    conn = connect()
    try:
        rows = conn.execute(
            "SELECT created_at, path, ip, COALESCE(region, '未知') AS region "
            "FROM visits ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def clear_visits() -> int:
    """清空全部访问记录，返回删除条数。"""
    conn = connect()
    try:
        cur = conn.execute("DELETE FROM visits")
        conn.commit()
        return int(cur.rowcount or 0)
    finally:
        conn.close()
