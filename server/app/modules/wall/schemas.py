"""展示墙的对外数据契约（多游戏通用）。"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class WallShare(BaseModel):
    score: Optional[int] = None  # 通用分数（新游戏用）
    ms: Optional[int] = None  # 反应力兼容字段
    nickname: Optional[str] = None
    client_id: Optional[str] = None  # 浏览器稳定标识，用于"同一人"去重
    website: Optional[str] = None  # 蜜罐字段，真人看不到，机器人常会填
