from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import CORS_ORIGINS
from .db import Base, engine
from .routers import activities, auth, careers, dashboard, lessons, quizzes


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Creates tables if missing. For PostgreSQL schema changes later, use Alembic migrations.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="AI Explorer API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=["*"], allow_headers=["*"])

app.include_router(auth.router)
app.include_router(lessons.router)
app.include_router(quizzes.router)
app.include_router(dashboard.router)
app.include_router(activities.router)
app.include_router(careers.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
