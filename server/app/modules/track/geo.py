"""离线 IP 地理位置查询（ip2region）。

依赖可选：装了 `ip2region` 且提供了 xdb 数据文件才会真正解析；
否则 lookup() 返回 None，记录里地区显示"未知"，不影响其它功能。
"""
from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

from ...infra.database import DATA_DIR

# server/data/ip2region.xdb（可用环境变量 GEO_DB_PATH 覆盖）
_DEFAULT_DB = Path(os.environ.get("GEO_DB_PATH", str(DATA_DIR / "ip2region.xdb")))

_searcher = None
_tried = False


def _load():
    global _searcher, _tried
    if _tried:
        return _searcher
    _tried = True
    if not _DEFAULT_DB.is_file():
        return None
    try:
        from ip2region import Ip2Region  # type: ignore

        _searcher = Ip2Region(str(_DEFAULT_DB))
    except Exception:
        _searcher = None
    return _searcher


def lookup(ip: str) -> Optional[dict]:
    """返回 {country, province, city, label}；失败返回 None。"""
    searcher = _load()
    if searcher is None or not ip:
        return None
    try:
        raw = None
        for fn in ("binarySearch", "search", "searchIP"):
            method = getattr(searcher, fn, None)
            if callable(method):
                raw = method(ip)
                break
        if not raw:
            return None
        # 典型格式： 中国|0|广东省|深圳市|电信
        parts = str(raw).split("|")
        country = parts[0] if parts and parts[0] not in ("0", "") else None
        province = parts[2] if len(parts) > 2 and parts[2] not in ("0", "") else None
        city = parts[3] if len(parts) > 3 and parts[3] not in ("0", "") else None
        label_parts = [p for p in [province, city] if p] or ([country] if country else [])
        label = " ".join(label_parts) or None
        return {"country": country, "province": province, "city": city, "label": label}
    except Exception:
        return None
