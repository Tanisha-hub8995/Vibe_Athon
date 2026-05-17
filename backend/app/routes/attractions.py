from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func as sql_func
from typing import List

from app.database import get_db
from app.models.tourist_place import TouristPlace
from app.schemas.places import TouristPlaceResponse
from app.services import opentripmap, unsplash

router = APIRouter()


@router.get("/nearby", response_model=List[TouristPlaceResponse])
async def get_nearby_attractions(
    lat: float = Query(22.5726),
    lng: float = Query(88.3639),
    radius: int = Query(5000),
    category: str = Query("interesting_places"),
    db: AsyncSession = Depends(get_db),
):
    """Get nearby tourist attractions."""
    max_deg = radius / 111000.0
    query = select(TouristPlace).where(
        sql_func.abs(TouristPlace.lat - lat) <= max_deg,
        sql_func.abs(TouristPlace.lng - lng) <= max_deg,
    )
    result = await db.execute(query.limit(15))
    db_places = result.scalars().all()
    if db_places:
        return db_places

    external = await opentripmap.get_nearby_attractions(lat, lng, radius, category)
    images = unsplash.get_fallback_images("tourist", len(external))
    places = []
    for i, a in enumerate(external):
        kind_map = {"historical": "historical", "museums": "cultural", "nature": "nature", "religion": "cultural"}
        cat = "general"
        for k, v in kind_map.items():
            if k in a.get("kinds", ""):
                cat = v
                break
        tp = TouristPlace(
            name=a["name"], lat=a["lat"], lng=a["lng"],
            category=cat,
            rating=round(a.get("rate", 5) / 2, 1),
            images=[images[i % len(images)]] if images else [],
            tags=a.get("kinds", "").split(",")[:3],
            external_id=a.get("xid", ""),
            source="opentripmap",
        )
        db.add(tp)
        places.append(tp)
    await db.commit()
    for p in places:
        await db.refresh(p)
    return places


@router.get("/{place_id}", response_model=TouristPlaceResponse)
async def get_attraction(place_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TouristPlace).where(TouristPlace.id == place_id))
    place = result.scalars().first()
    if not place:
        raise HTTPException(status_code=404, detail="Tourist place not found")
    return place
