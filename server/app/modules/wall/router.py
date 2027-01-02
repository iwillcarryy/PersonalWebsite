"""API 层：展示墙（多游戏今日榜）路由。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Request

from . import service
from .schemas import WallShare

router = APIRouter(tags=["wall"])


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for")
    return xff.split(",")[0].strip() if xff else (request.client.host if request.client else "unknown")


@router.post("/wall/{feature}")
async def submit(feature: str, payload: WallShare, request: Request) -> dict:
    score = payload.score if payload.score is not None else payload.ms
    if score is None:
        return {"ok": False, "error": "缺少分数"}
    return service.submit(
        feature=feature,
        score=int(score),
        nickname=payload.nickname,
        honeypot=payload.website,
        client_id=payload.client_id,
        ip=_client_ip(request),
    )


@router.get("/wall/{feature}/today")
async def today(feature: str, score: Optional[int] = None, ms: Optional[int] = None) -> dict:
    my_score = score if score is not None else ms
    return service.get_leaderboard(feature, my_score)


@router.post("/wall/{feature}/{entry_id}/withdraw")
async def withdraw(feature: str, entry_id: int, request: Request) -> dict:
    return service.withdraw(entry_id, ip=_client_ip(request))
