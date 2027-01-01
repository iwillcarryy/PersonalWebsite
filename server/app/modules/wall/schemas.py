"""展示墙的对外数据契约。"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class ReactionShare(BaseModel):
    ms: int
    nickname: Optional[str] = None
    client_id: Optional[str] = None  # 浏览器生成的稳定标识，用于"同一人"去重
    website: Optional[str] = None  # 蜜罐字段，真人看不到，机器人常会填
