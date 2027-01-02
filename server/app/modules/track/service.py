"""业务层：记录访问、生成每日 PV/UV 统计。"""
from __future__ import annotations

import hashlib
from typing import Optional

from ...core import clock
from ...core.config import settings
from . import geo, repository

# 明显是机器人/脚本的 UA 关键词，直接不计
_BOT_KEYWORDS = (
    "bot",
    "spider",
    "crawler",
    "curl",
    "wget",
    "python-requests",
    "httpclient",
    "headless",
)


def _visitor(client_id: Optional[str], ip: str) -> str:
    raw = client_id.strip() if (client_id and client_id.strip()) else ip
    return hashlib.sha256((raw + settings.idea_salt).encode("utf-8")).hexdigest()[:32]


def mask_ip(ip: str) -> Optional[str]:
    """脱敏：IPv4 隐藏最后一段（1.2.3.x），IPv6 保留前 4 组。"""
    if not ip:
        return None
    if ":" in ip:  # IPv6
        return ":".join(ip.split(":")[:4]) + "::"
    parts = ip.split(".")
    if len(parts) == 4:
        return ".".join(parts[:3] + ["x"])
    return ip


def record(
    *, path: str, client_id: Optional[str], referrer: Optional[str], ip: str, ua: str
) -> dict:
    p = (path or "").strip()[:200]
    if not p:
        return {"ok": True}
    if any(k in (ua or "").lower() for k in _BOT_KEYWORDS):
        return {"ok": True}
    repository.insert_visit(
        day=clock.today().isoformat(),
        path=p,
        visitor=_visitor(client_id, ip),
        referrer=(referrer or "").strip()[:200],
        ip=mask_ip(ip),
        region=(geo.lookup(ip) or {}).get("label"),
    )
    return {"ok": True}


def stats(days: int) -> dict:
    days = max(1, min(days, 90))
    return {"ok": True, "days": days, "daily": repository.daily_stats(days)}


def region_distribution(days: int) -> dict:
    days = max(1, min(days, 90))
    return {"ok": True, "days": days, "regions": repository.region_stats(days)}


def recent(limit: int) -> dict:
    limit = max(1, min(limit, 200))
    return {"ok": True, "items": repository.recent_visits(limit)}


def clear_visits() -> dict:
    return {"ok": True, "deleted": repository.clear_visits()}
