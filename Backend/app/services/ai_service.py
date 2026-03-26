from __future__ import annotations

from app.core.config import settings


async def explain_route(route: dict) -> str:
    if not settings.anthropic_api_key:
        score = route.get("safety_score")
        points = route.get("safety_points", [])
        dangerous = sum(1 for p in points if p.get("severity") == "dangerous")
        medium = sum(1 for p in points if p.get("severity") == "medium")
        return (
            "This route was selected because it reduces exposure to higher-risk areas "
            f"(safety score: {score}). Along the corridor we detected fewer high-severity "
            f"hotspots (dangerous: {dangerous}, medium: {medium}) and biased the path toward "
            "better-lit streets and areas with more visible police presence where possible."
        )

    from anthropic import AsyncAnthropic

    client = AsyncAnthropic(api_key=settings.anthropic_api_key)
    msg = await client.messages.create(
        model="claude-3-5-sonnet-latest",
        max_tokens=220,
        temperature=0.4,
        system="You explain why a route is safer, briefly and clearly, in 3-6 sentences.",
        messages=[
            {
                "role": "user",
                "content": "Explain why this route is safer and what risks it avoids.\n\nROUTE JSON:\n"
                + str(route),
            }
        ],
    )
    parts = []
    for block in msg.content:
        if getattr(block, "type", None) == "text":
            parts.append(block.text)
    return "\n".join(parts).strip()

