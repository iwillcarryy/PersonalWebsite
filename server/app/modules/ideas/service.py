"""业务层：想法投递的校验、限频与入库编排。"""
from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque
from typing import Deque, Dict

from ...core.config import settings
from . import notifier, repository
from .schemas import IdeaCreate

MIN_LEN = 5
MAX_LEN = 800

# 内存滑动窗口限频：ip_hash -> 时间戳队列
_BUCKETS: Dict[str, Deque[float]] = defaultdict(deque)


def _ip_hash(ip: str) -> str:
    return hashlib.sha256((ip + settings.idea_salt).encode("utf-8")).hexdigest()[:32]


def _rate_ok(key: str) -> bool:
    now = time.time()
    q = _BUCKETS[key]
    while q and now - q[0] > 86400:
        q.popleft()
    if len(q) >= settings.ideas_per_day:
        return False
    recent = [t for t in q if now - t <= 60]
    if len(recent) >= settings.ideas_per_min:
        return False
    q.append(now)
    return True


async def submit_idea(payload: IdeaCreate, *, ip: str, ua: str) -> dict:
    # 蜜罐命中：假装成功、不入库
    if payload.website:
        return {"ok": True, "id": 0}

    content = (payload.content or "").strip()
    if len(content) < MIN_LEN:
        return {"ok": False, "error": "脑洞有点短，再多写一点点吧～"}
    if len(content) > MAX_LEN:
        content = content[:MAX_LEN]

    key = _ip_hash(ip)
    if not _rate_ok(key):
        return {"ok": False, "error": "投递太频繁啦，喝口水再来～"}

    nickname = (payload.nickname or "").strip()[:24] or None
    contact = (payload.contact or "").strip()[:120] or None
    category = (payload.category or "").strip()[:24] or None

    idea_id = repository.insert_idea(
        content=content,
        category=category,
        nickname=nickname,
        contact=contact,
        ip_hash=key,
        ua=ua[:300],
    )
    await notifier.push_idea(idea_id, content, category, nickname, contact)
    return {"ok": True, "id": idea_id}
