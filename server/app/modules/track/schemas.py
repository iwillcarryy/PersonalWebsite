"""访问统计的对外数据契约。"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class TrackEvent(BaseModel):
    path: str = ""
    client_id: Optional[str] = None
    referrer: Optional[str] = None
