from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .infra.database import init_db
from .modules.health import router as health_router
from .modules.ideas import router as ideas_router
from .modules.wall import router as wall_router
from .modules.track import router as track_router
from .modules.dataadmin import router as dataadmin_router
from .modules.features import router as features_router

# 目录结构：server/app/main.py -> 项目根 / web / dist
BASE_DIR = Path(__file__).resolve().parent.parent  # server/
WEB_DIST = BASE_DIR.parent / "web" / "dist"  # 前端构建产物

@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()  # 建表（幂等）
    yield


app = FastAPI(title="个人网站", version="0.1.0", lifespan=lifespan)

# 所有功能接口统一挂在 /api 下
app.include_router(health_router, prefix="/api")
app.include_router(ideas_router, prefix="/api")
app.include_router(wall_router, prefix="/api")
app.include_router(track_router, prefix="/api")
app.include_router(dataadmin_router, prefix="/api")
app.include_router(features_router, prefix="/api")


if WEB_DIST.exists():
    # 静态资源（js/css/图片等）
    app.mount("/assets", StaticFiles(directory=WEB_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def spa(full_path: str):
        """静态文件直出；其余路径回落到 index.html，交给前端路由处理。"""
        candidate = WEB_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(WEB_DIST / "index.html")

else:

    @app.get("/")
    async def not_built():
        return {
            "message": "前端尚未构建。开发时：cd web && npm run dev；"
            "上线前：cd web && npm run build 后重启本服务。"
        }
