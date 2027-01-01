"""业务层：反应力成绩上"今日榜"的校验、限频与排名计算。"""
from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque
from datetime import date
from typing import Deque, Dict, Optional

from ...core.config import settings
from . import repository

FEATURE = "reaction"
MIN_MS = 100  # 低于此值多为作弊/误触
MAX_MS = 3000
PER_MIN = 10
PER_DAY = 300

# 内存滑动窗口限频：ip_hash -> 时间戳队列
_BUCKETS: Dict[str, Deque[float]] = defaultdict(deque)


def _ip_hash(ip: str) -> str:
    return hashlib.sha256((ip + settings.idea_salt).encode("utf-8")).hexdigest()[:32]


def _rate_ok(key: str) -> bool:
    now = time.time()
    q = _BUCKETS[key]
    while q and now - q[0] > 86400:
        q.popleft()
    if len(q) >= PER_DAY:
        return False
    recent = [t for t in q if now - t <= 60]
    if len(recent) >= PER_MIN:
        return False
    q.append(now)
    return True


def _today() -> str:
    return date.today().isoformat()


def submit_reaction(
    *,
    ms: int,
    nickname: Optional[str],
    honeypot: Optional[str],
    client_id: Optional[str],
    ip: str,
) -> dict:
    # 蜜罐命中：假装成功、不入库
    if honeypot:
        return {"ok": True, "id": 0}

    if ms < MIN_MS:
        return {"ok": False, "error": "这个手速不太真实，正常测一次哦～"}
    if ms > MAX_MS:
        return {"ok": False, "error": "成绩超出范围了，重新测一次吧"}

    key = _ip_hash(ip)
    if not _rate_ok(key):
        return {"ok": False, "error": "上墙太频繁啦，稍后再来～"}

    nick = (nickname or "").strip()[:16] or None
    cid = (client_id or "").strip()[:64] or None
    entry_id, is_best, best_score = repository.upsert_best(
        feature=FEATURE,
        day=_today(),
        payload={"ms": ms},
        score=ms,
        nickname=nick,
        ip_hash=key,
        client_id=cid,
    )
    return {"ok": True, "id": entry_id, "best": is_best, "score": best_score}


def get_leaderboard(my_ms: Optional[int] = None) -> dict:
    day = _today()
    top = repository.list_today(FEATURE, day, limit=20)
    scores = repository.today_scores(FEATURE, day)
    total = len(scores)

    result: dict = {"ok": True, "total": total, "top": top}
    if my_ms is not None and total > 0:
        rank = sum(1 for s in scores if s < my_ms) + 1
        beat = sum(1 for s in scores if s > my_ms)
        result["rank"] = rank
        result["beatPercent"] = round(100 * beat / total)
    return result


def withdraw(entry_id: int, ip: str) -> dict:
    removed = repository.delete_own(entry_id, _ip_hash(ip), _today())
    return {"ok": removed > 0}
