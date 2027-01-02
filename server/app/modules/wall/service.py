"""业务层：各游戏成绩上"今日榜"的校验、限频与排名计算（多 feature 通用）。"""
from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional

from ...core import clock
from ...core.config import settings
from . import repository

# 每个榜单的分数区间与好坏方向（lower_better=True 表示越小越好，如反应时间）
FEATURES: Dict[str, dict] = {
    "reaction": {"min": 100, "max": 3000, "lower_better": True},
    "mole": {"min": 0, "max": 999, "lower_better": False},
    "color": {"min": 0, "max": 999, "lower_better": False},
    "memory": {"min": 1, "max": 99, "lower_better": False},
}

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
    return clock.today().isoformat()


def submit(
    *,
    feature: str,
    score: int,
    nickname: Optional[str],
    honeypot: Optional[str],
    client_id: Optional[str],
    ip: str,
) -> dict:
    cfg = FEATURES.get(feature)
    if cfg is None:
        return {"ok": False, "error": "未知的榜单"}

    # 蜜罐命中：假装成功、不入库
    if honeypot:
        return {"ok": True, "id": 0}

    if score < cfg["min"]:
        return {"ok": False, "error": "这个成绩不太真实，再来一次哦～"}
    if score > cfg["max"]:
        return {"ok": False, "error": "成绩超出范围了，重新来一次吧"}

    key = _ip_hash(ip)
    if not _rate_ok(key):
        return {"ok": False, "error": "上墙太频繁啦，稍后再来～"}

    nick = (nickname or "").strip()[:16] or None
    cid = (client_id or "").strip()[:64] or None
    entry_id, is_best, best_score = repository.upsert_best(
        feature=feature,
        day=_today(),
        payload={"score": score},
        score=score,
        nickname=nick,
        ip_hash=key,
        client_id=cid,
        lower_better=cfg["lower_better"],
    )
    return {"ok": True, "id": entry_id, "best": is_best, "score": best_score}


def get_leaderboard(feature: str, my_score: Optional[int] = None) -> dict:
    cfg = FEATURES.get(feature)
    if cfg is None:
        return {"ok": False, "total": 0, "top": []}
    day = _today()
    lower = cfg["lower_better"]
    top = repository.list_today(feature, day, limit=20, lower_better=lower)
    scores = repository.today_scores(feature, day)
    total = len(scores)

    result: dict = {"ok": True, "total": total, "top": top}
    if my_score is not None and total > 0:
        if lower:
            rank = sum(1 for s in scores if s < my_score) + 1
            beat = sum(1 for s in scores if s > my_score)
        else:
            rank = sum(1 for s in scores if s > my_score) + 1
            beat = sum(1 for s in scores if s < my_score)
        result["rank"] = rank
        result["beatPercent"] = round(100 * beat / total)
    return result


def withdraw(entry_id: int, ip: str) -> dict:
    removed = repository.delete_own(entry_id, _ip_hash(ip), _today())
    return {"ok": removed > 0}
