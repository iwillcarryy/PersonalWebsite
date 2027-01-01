"""API 层：展示墙（反应力今日榜）路由。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Request

from . import service
from .schemas import ReactionShare

router = APIRouter(tags=["wall"])


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for")
    return xff.split(",")[0].strip() if xff else (request.client.host if request.client else "unknown")


@router.post("/wall/reaction")
async def submit_reaction(payload: ReactionShare, request: Request) -> dict:
    return service.submit_reaction(
        ms=payload.ms,
        nickname=payload.nickname,
        honeypot=payload.website,
        client_id=payload.client_id,
        ip=_client_ip(request),
    )


@router.get("/wall/reaction/today")
async def reaction_today(ms: Optional[int] = None) -> dict:
    return service.get_leaderboard(my_ms=ms)


@router.post("/wall/reaction/{entry_id}/withdraw")
async def withdraw_reaction(entry_id: int, request: Request) -> dict:
    return service.withdraw(entry_id, ip=_client_ip(request))
