from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from app.db.mongo import get_db
from app.schemas.report import ReportCreate, ReportOut

router = APIRouter(prefix="", tags=["reports"])


@router.get("/reports", response_model=list[ReportOut])
async def list_reports(db=Depends(get_db)) -> list[ReportOut]:
    items: list[ReportOut] = []
    async for doc in db["reports"].find({}).sort("created_at", -1):
        items.append(
            ReportOut(
                id=str(doc["_id"]),
                type=doc["type"],
                location=doc["location"],
                description=doc["description"],
                created_at=doc["created_at"],
            )
        )
    return items


@router.post("/report", response_model=ReportOut)
async def create_report(payload: ReportCreate, db=Depends(get_db)) -> ReportOut:
    doc = {
        "type": payload.type,
        "location": payload.location.model_dump(),
        "description": payload.description,
        "created_at": datetime.now(timezone.utc),
    }
    res = await db["reports"].insert_one(doc)
    if not res.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to save report")
    return ReportOut(
        id=str(res.inserted_id),
        type=payload.type,
        location=payload.location,
        description=payload.description,
        created_at=doc["created_at"],
    )

