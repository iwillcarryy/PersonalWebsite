"""统一时间来源：站内所有"现在"都从这里取。

容器默认时区通常是 UTC，直接用 datetime.now().astimezone() 会得到 UTC 时间，
导致管理后台的访问时间比北京时间早 8 小时、每日 PV/UV 与排行榜的"今天"在凌晨错位。
这里固定使用东八区，可用环境变量 APP_TZ_OFFSET_MINUTES 覆盖（默认 480 分钟）。
"""
from __future__ import annotations

import os
from datetime import date, datetime, timedelta, timezone

_OFFSET_MINUTES = int(os.environ.get("APP_TZ_OFFSET_MINUTES", "480"))

TZ = timezone(timedelta(minutes=_OFFSET_MINUTES))


def now() -> datetime:
    """当前时间（带时区）。"""
    return datetime.now(TZ)


def today() -> date:
    """当前日期（按站内时区，用于 day 分组）。"""
    return now().date()


def stamp() -> str:
    """写入数据库的时间戳，如 2027-01-02T19:47:58+08:00。"""
    return now().isoformat(timespec="seconds")
