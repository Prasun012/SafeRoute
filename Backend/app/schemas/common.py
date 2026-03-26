from __future__ import annotations

from pydantic import BaseModel, Field


class LngLat(BaseModel):
    lng: float = Field(..., ge=-180, le=180)
    lat: float = Field(..., ge=-90, le=90)

