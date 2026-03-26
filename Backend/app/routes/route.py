from __future__ import annotations

from fastapi import APIRouter

from app.schemas.route import RouteRequest, RouteResponse
from app.services.routing_service import build_mock_route
from app.services.safety_service import build_mock_safety_points, compute_safety_score

router = APIRouter(prefix="", tags=["route"])


@router.post("/route", response_model=RouteResponse)
async def create_route(payload: RouteRequest) -> RouteResponse:
    geometry = build_mock_route(payload.start, payload.destination)
    seed = abs(hash(f"{payload.start}|{payload.destination}")) % (2**31 - 1)
    safety_points = build_mock_safety_points(geometry, seed)
    score = compute_safety_score(safety_points, seed)
    return RouteResponse(
        start=payload.start,
        destination=payload.destination,
        safety_score=score,
        geometry=geometry,
        safety_points=safety_points,
    )

