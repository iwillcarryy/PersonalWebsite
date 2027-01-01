#!/usr/bin/env bash
# 服务器端一键部署：拉最新代码 -> 重建镜像 -> 重启。日常更新只需在服务器执行 ./deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "==> 拉取最新代码"
git pull --ff-only

echo "==> 重建并启动容器"
docker compose up -d --build

echo "==> 清理悬空镜像（释放磁盘）"
docker image prune -f

echo "==> 当前状态"
docker compose ps
echo "✅ 部署完成。访问 http://<你的域名或公网IP>:8000"
