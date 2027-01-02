"""外部通知：把新想法推送到飞书群机器人。"""
from __future__ import annotations

import logging
from typing import List, Optional

import httpx

from ...core import clock
from ...core.config import settings

log = logging.getLogger("ideas.notifier")


def _build_card(elements: List[dict]) -> dict:
    return {
        "msg_type": "interactive",
        "card": {
            "config": {"wide_screen_mode": True},
            "header": {
                "template": "yellow",
                "title": {"tag": "plain_text", "content": "💡 收到一个新想法"},
            },
            "elements": elements,
        },
    }


async def push_idea(
    idea_id: int,
    content: str,
    category: Optional[str],
    nickname: Optional[str],
    contact: Optional[str],
) -> None:
    if not settings.feishu_webhook_url:
        return  # 未配置则静默跳过

    signer = nickname.strip() if nickname and nickname.strip() else "匿名访客"
    cat = category.strip() if category else "未分类"
    when = clock.now().strftime("%Y-%m-%d %H:%M")
    elements: List[dict] = [
        {"tag": "div", "text": {"tag": "lark_md", "content": content}},
        {"tag": "hr"},
        {
            "tag": "div",
            "fields": [
                {"is_short": True, "text": {"tag": "lark_md", "content": f"**类型**\n{cat}"}},
                {"is_short": True, "text": {"tag": "lark_md", "content": f"**署名**\n{signer}"}},
            ],
        },
    ]
    if contact:
        elements.append(
            {"tag": "div", "text": {"tag": "lark_md", "content": f"**联系方式**\n{contact}"}}
        )
    elements.append(
        {"tag": "note", "elements": [{"tag": "plain_text", "content": f"#{idea_id} · {when}"}]}
    )

    try:
        async with httpx.AsyncClient(timeout=6) as client:
            resp = await client.post(settings.feishu_webhook_url, json=_build_card(elements))
            resp.raise_for_status()
    except Exception as exc:  # 推送失败不影响访客提交
        log.warning("feishu push failed: %s", exc)
