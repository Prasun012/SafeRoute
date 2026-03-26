from __future__ import annotations

from pydantic import BaseModel, Field

from app.schemas.common import LngLat


class RouteRequest(BaseModel):
    start: str = Field(..., min_length=2, max_length=200)
    destination: str = Field(..., min_length=2, max_length=200)


class SafetyPoint(BaseModel):
    id: str
    layer: str  # lighting | crime | police | accident
    severity: str  # safe | medium | dangerous
    location: LngLat
    label: str


class RouteResponse(BaseModel):
    start: str
    destination: str
    safety_score: int = Field(..., ge=0, le=100)
    geometry: dict  # GeoJSON LineString
    safety_points: list[SafetyPoint]

