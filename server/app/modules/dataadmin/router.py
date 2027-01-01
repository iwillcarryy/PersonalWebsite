"""数据管理 API：查看/修改/删除数据库记录（口令保护）。

安全约束：
- 只允许白名单内的表，杜绝任意表名注入；
- 列名必须是该表真实存在的列，值全部参数化，杜绝 SQL 注入；
- 需要请求头 x-admin-token == ADMIN_TOKEN。
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Body, Header, HTTPException

from ...core.config import settings
from ...infra.database import connect

router = APIRouter(tags=["admin-data"])

ALLOWED_TABLES = ("ideas", "wall", "visits")


def _auth(x_admin_token: Optional[str]) -> None:
    if not settings.admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="unauthorized")


def _columns(conn, table: str) -> list[dict]:
    rows = conn.execute(f"PRAGMA table_info({table})").fetchall()
    return [{"name": r[1], "type": r[2], "pk": bool(r[5])} for r in rows]


@router.get("/admin/data/tables")
async def list_tables(x_admin_token: Optional[str] = Header(default=None)) -> dict:
    _auth(x_admin_token)
    conn = connect()
    try:
        out = []
        for t in ALLOWED_TABLES:
            count = conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
            out.append({"name": t, "columns": _columns(conn, t), "count": count})
        return {"ok": True, "tables": out}
    finally:
        conn.close()


@router.get("/admin/data/{table}")
async def list_rows(
    table: str,
    limit: int = 200,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    _auth(x_admin_token)
    if table not in ALLOWED_TABLES:
        raise HTTPException(status_code=404, detail="table not allowed")
    limit = max(1, min(limit, 1000))
    conn = connect()
    try:
        rows = conn.execute(f"SELECT * FROM {table} ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        return {"ok": True, "table": table, "columns": _columns(conn, table), "rows": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/admin/data/{table}/{row_id}")
async def update_row(
    table: str,
    row_id: int,
    payload: dict = Body(...),
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    _auth(x_admin_token)
    if table not in ALLOWED_TABLES:
        raise HTTPException(status_code=404, detail="table not allowed")
    conn = connect()
    try:
        editable = {c["name"] for c in _columns(conn, table)} - {"id"}
        sets, vals = [], []
        for key, value in payload.items():
            if key in editable:  # 忽略未知/主键列
                sets.append(f"{key} = ?")
                vals.append(value)
        if not sets:
            return {"ok": False, "error": "没有可更新的字段"}
        vals.append(row_id)
        conn.execute(f"UPDATE {table} SET {', '.join(sets)} WHERE id = ?", vals)
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()


@router.delete("/admin/data/{table}/{row_id}")
async def delete_row(
    table: str,
    row_id: int,
    x_admin_token: Optional[str] = Header(default=None),
) -> dict:
    _auth(x_admin_token)
    if table not in ALLOWED_TABLES:
        raise HTTPException(status_code=404, detail="table not allowed")
    conn = connect()
    try:
        conn.execute(f"DELETE FROM {table} WHERE id = ?", (row_id,))
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()
