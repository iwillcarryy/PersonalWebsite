"""想法的对外数据契约。"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class IdeaCreate(BaseModel):
    content: str = ""
    category: Optional[str] = None
    nickname: Optional[str] = None
    contact: Optional[str] = None
    website: Optional[str] = None  # 蜜罐字段，真人看不到，机器人常会填
