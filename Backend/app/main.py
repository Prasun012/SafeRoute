from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.mongo import close_mongo_connection, connect_to_mongo
from app.routes.explain import router as explain_router
from app.routes.report import router as report_router
from app.routes.route import router as route_router


def _cors_origins() -> list[str]:
    raw = settings.cors_origins.strip()
    if not raw:
        return []
    return [o.strip() for o in raw.split(",") if o.strip()]


app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins() or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _startup() -> None:
    await connect_to_mongo()


@app.on_event("shutdown")
async def _shutdown() -> None:
    await close_mongo_connection()


@app.get("/health")
async def health() -> dict:
    return {"ok": True}


app.include_router(route_router)
app.include_router(report_router)
app.include_router(explain_router)

