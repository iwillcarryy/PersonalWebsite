"""功能开关 API：读取是公开的（前端据此隐藏入口），写入需要管理口令。"""
from __future__ import annotations

import re
from typing import Optional

from fastapi import APIRouter, Body, Header, HTTPException

from ...core.config import settings
from . import repository

router = APIRouter(tags=["features"])

# 开关 key 由前端目录约定，只允许小写字母、数字与 . _ -
_KEY_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{0,63}$")


@router.get("/features")
async def get_features() -> dict:
    return {"ok": True, "overrides": repository.list_overrides()}


@router.put("/admin/features/{key}")
async def set_feature(
    key: str,
    payload: dict = Body(...),
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")
    if not _KEY_RE.match(key):
        raise HTTPException(status_code=400, detail="invalid key")
    enabled = payload.get("enabled")
    if not isinstance(enabled, bool):
        raise HTTPException(status_code=400, detail="enabled must be boolean")
    repository.set_override(key, enabled)
    return {"ok": True, "key": key, "enabled": enabled}
