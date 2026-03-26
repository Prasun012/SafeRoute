from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import LngLat

ReportType = Literal["Crime", "Accident", "Lighting", "Police"]


class ReportCreate(BaseModel):
    type: ReportType
    location: LngLat
    description: str = Field(..., min_length=3, max_length=1000)


class ReportOut(BaseModel):
    id: str
    type: ReportType
    location: LngLat
    description: str
    created_at: datetime

