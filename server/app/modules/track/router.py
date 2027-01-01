"""API 层：访问打点（公开）与每日统计（口令保护）。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Header, HTTPException, Request

from ...core.config import settings
from . import service
from .schemas import TrackEvent

router = APIRouter(tags=["track"])


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for")
    return xff.split(",")[0].strip() if xff else (request.client.host if request.client else "unknown")


@router.post("/track")
async def track(payload: TrackEvent, request: Request) -> dict:
    return service.record(
        path=payload.path,
        client_id=payload.client_id,
        referrer=payload.referrer,
        ip=_client_ip(request),
        ua=request.headers.get("user-agent", ""),
    )


@router.get("/stats/daily")
async def stats(
    days: int = 30,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")
    return service.stats(days)


@router.get("/stats/regions")
async def regions(
    days: int = 30,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")
    return service.region_distribution(days)


@router.get("/stats/recent")
async def recent(
    limit: int = 100,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")
    return service.recent(limit)


@router.delete("/stats/visits")
async def clear_visits(x_admin_token: Optional[str] = Header(default=None)) -> dict:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")
    return service.clear_visits()
