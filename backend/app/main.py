import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from app.config import settings
from app.database import init_db
from app.auth.routes import router as auth_router
from app.routes.places import router as places_router
from app.routes.hotels import router as hotels_router
from app.routes.attractions import router as attractions_router
from app.routes.chat import router as chat_router
from app.routes.trails import router as trails_router
from app.routes.social import router as social_router
from app.routes.upload import router as upload_router
from app.routes.locations import router as locations_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables
    await init_db()
    # Try seeding if DB is empty
    try:
        from app.seed import seed_data
        await seed_data()
    except Exception:
        pass
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="FoodTrail AI — Discover authentic regional food culture with AI-powered assistance",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files as static
uploads_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Register routers
prefix = settings.API_V1_STR
app.include_router(auth_router, prefix=f"{prefix}/auth", tags=["Authentication"])
app.include_router(places_router, prefix=f"{prefix}/places", tags=["Food Places"])
app.include_router(hotels_router, prefix=f"{prefix}/hotels", tags=["Hotels"])
app.include_router(attractions_router, prefix=f"{prefix}/attractions", tags=["Tourist Attractions"])
app.include_router(locations_router, prefix=f"{prefix}/locations", tags=["Locations"])
app.include_router(chat_router, prefix=f"{prefix}/chat", tags=["AI Chat"])
app.include_router(trails_router, prefix=f"{prefix}/trails", tags=["Food Trails"])
app.include_router(social_router, prefix=f"{prefix}", tags=["Social & Reviews"])
app.include_router(upload_router, prefix=f"{prefix}/upload", tags=["File Upload"])


@app.get("/")
async def root():
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
