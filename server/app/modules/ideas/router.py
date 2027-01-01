"""API 层：想法投递路由（薄封装，业务在 service）。"""
from __future__ import annotations

from fastapi import APIRouter, Request

from .schemas import IdeaCreate
from .service import submit_idea

router = APIRouter(tags=["ideas"])


@router.post("/ideas")
async def create_idea(payload: IdeaCreate, request: Request) -> dict:
    xff = request.headers.get("x-forwarded-for")
    ip = xff.split(",")[0].strip() if xff else (request.client.host if request.client else "unknown")
    ua = request.headers.get("user-agent", "")
    return await submit_idea(payload, ip=ip, ua=ua)
