from __future__ import annotations

from pydantic import BaseModel, Field


class ExplainRequest(BaseModel):
    route: dict = Field(..., description="Route object returned by /route")


class ExplainResponse(BaseModel):
    explanation: str

