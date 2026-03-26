from __future__ import annotations

from fastapi import APIRouter

from app.schemas.explain import ExplainRequest, ExplainResponse
from app.services.ai_service import explain_route

router = APIRouter(prefix="", tags=["ai"])


@router.post("/explain", response_model=ExplainResponse)
async def explain(payload: ExplainRequest) -> ExplainResponse:
    explanation = await explain_route(payload.route)
    return ExplainResponse(explanation=explanation)

