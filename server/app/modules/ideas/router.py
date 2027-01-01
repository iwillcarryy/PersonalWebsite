"""API 层：想法投递（公开）+ 想法管理（口令保护）。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Header, HTTPException, Request

from ...core.config import settings
from . import repository
from .schemas import IdeaCreate
from .service import submit_idea

router = APIRouter(tags=["ideas"])


def _auth(x_admin_token: Optional[str]) -> None:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")


@router.post("/ideas")
async def create_idea(payload: IdeaCreate, request: Request) -> dict:
    xff = request.headers.get("x-forwarded-for")
    ip = xff.split(",")[0].strip() if xff else (request.client.host if request.client else "unknown")
    ua = request.headers.get("user-agent", "")
    return await submit_idea(payload, ip=ip, ua=ua)


@router.get("/ideas/admin")
async def admin_list(
    limit: int = 200,
    status: Optional[str] = None,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    _auth(x_admin_token)
    limit = max(1, min(limit, 500))
    return {"ok": True, "items": repository.list_ideas(limit=limit, status=status)}


@router.post("/ideas/admin/{idea_id}/read")
async def admin_mark_read(
    idea_id: int,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    _auth(x_admin_token)
    repository.set_idea_status(idea_id, "read")
    return {"ok": True}


@router.delete("/ideas/admin/{idea_id}")
async def admin_delete(
    idea_id: int,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    _auth(x_admin_token)
    repository.delete_idea(idea_id)
    return {"ok": True}
