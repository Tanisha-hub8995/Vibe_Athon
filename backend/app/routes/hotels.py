from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func as sql_func
from typing import Optional, List

from app.database import get_db
from app.models.hotel import Hotel
from app.schemas.places import HotelResponse
from app.services import geoapify, unsplash

router = APIRouter()


@router.get("/nearby", response_model=List[HotelResponse])
async def get_nearby_hotels(
    lat: float = Query(22.5726),
    lng: float = Query(88.3639),
    radius: int = Query(5000),
    hotel_type: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """Get nearby hotels."""
    max_deg = radius / 111000.0
    query = select(Hotel).where(
        sql_func.abs(Hotel.lat - lat) <= max_deg,
        sql_func.abs(Hotel.lng - lng) <= max_deg,
    )
    if hotel_type:
        query = query.where(Hotel.hotel_type == hotel_type)
    result = await db.execute(query.limit(15))
    db_hotels = result.scalars().all()

    if db_hotels:
        return db_hotels

    external = await geoapify.search_hotels(lat, lng, radius)
    images = unsplash.get_fallback_images("hotel", len(external))
    hotels = []
    for i, h in enumerate(external):
        ht = h.get("hotel_type", "mid")
        price_map = {"budget": 1500, "mid": 4000, "luxury": 10000}
        hotel = Hotel(
            name=h["name"], lat=h["lat"], lng=h["lng"],
            address=h.get("address", ""), city=h.get("city", ""),
            hotel_type=ht,
            price_per_night=price_map.get(ht, 3000),
            rating=round(3.5 + (hash(h["name"]) % 15) / 10, 1),
            amenities=["WiFi", "AC", "Room Service"],
            images=[images[i % len(images)]] if images else [],
            source=h.get("source", "geoapify"),
            external_id=h.get("external_id", ""),
        )
        db.add(hotel)
        hotels.append(hotel)
    await db.commit()
    for h in hotels:
        await db.refresh(h)
    return hotels


@router.get("/{hotel_id}", response_model=HotelResponse)
async def get_hotel(hotel_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Hotel).where(Hotel.id == hotel_id))
    hotel = result.scalars().first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    return hotel
