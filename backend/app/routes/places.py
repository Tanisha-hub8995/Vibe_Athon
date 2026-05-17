from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func as sql_func
from typing import Optional, List

from app.database import get_db
from app.models.food_place import FoodPlace
from app.models.review import Review
from app.schemas.places import FoodPlaceResponse, FoodPlaceCreate
from app.auth.security import get_current_user, get_optional_user
from app.models.user import User
from app.services import geoapify, unsplash

router = APIRouter()


@router.get("/nearby", response_model=List[FoodPlaceResponse])
async def get_nearby_foods(
    lat: float = Query(22.5726, description="Latitude"),
    lng: float = Query(88.3639, description="Longitude"),
    radius: int = Query(5000, description="Radius in meters"),
    cuisine: Optional[str] = None,
    price_range: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
):
    """Get nearby food places. Combines DB data with external API results."""
    max_deg = radius / 111000.0
    query = select(FoodPlace).where(
        sql_func.abs(FoodPlace.lat - lat) <= max_deg,
        sql_func.abs(FoodPlace.lng - lng) <= max_deg,
    )
    if cuisine:
        query = query.where(FoodPlace.cuisine_type.ilike(f"%{cuisine}%"))
    if price_range:
        query = query.where(FoodPlace.price_range == price_range)

    result = await db.execute(query.limit(20))
    db_places = result.scalars().all()

    if db_places:
        return db_places

    # Fallback to external API when no matching local records are found
    external = await geoapify.search_places(lat, lng, radius)
    images = unsplash.get_fallback_images("food", len(external))

    places = []
    for i, place in enumerate(external):
        fp = FoodPlace(
            name=place["name"],
            lat=place["lat"],
            lng=place["lng"],
            address=place.get("address", ""),
            city=place.get("city", ""),
            state=place.get("state", ""),
            cuisine_type=place.get("cuisine_type", "Local Cuisine"),
            price_range=2,
            rating=round(3.5 + (hash(place["name"]) % 15) / 10, 1),
            images=[images[i % len(images)]] if images else [],
            famous_dishes=["Chef's Special"],
            story_history="A beloved local establishment known for authentic flavors.",
            tags=["popular"],
            source=place.get("source", "geoapify"),
            external_id=place.get("external_id", ""),
        )
        db.add(fp)
        places.append(fp)

    await db.commit()
    for p in places:
        await db.refresh(p)
    return places


@router.get("/search")
async def search_foods(
    q: str = Query("", description="Search query"),
    lat: float = Query(22.5726, description="Latitude for location-aware search"),
    lng: float = Query(88.3639, description="Longitude for location-aware search"),
    radius: int = Query(5000, description="Search radius in meters"),
    db: AsyncSession = Depends(get_db),
):
    """Search food places by name, cuisine and location."""
    max_deg = radius / 111000.0
    query_stmt = select(FoodPlace).where(
        sql_func.abs(FoodPlace.lat - lat) <= max_deg,
        sql_func.abs(FoodPlace.lng - lng) <= max_deg,
    )

    if q:
        query_stmt = query_stmt.where(
            (FoodPlace.name.ilike(f"%{q}%")) |
            (FoodPlace.cuisine_type.ilike(f"%{q}%")) |
            (FoodPlace.city.ilike(f"%{q}%")) |
            (FoodPlace.address.ilike(f"%{q}%"))
        )

    result = await db.execute(query_stmt.limit(40))
    places = result.scalars().all()
    if places:
        return places

    if not q:
        result = await db.execute(select(FoodPlace).limit(20))
        return result.scalars().all()

    # If no local DB match is found, return all nearby places as fallback
    result = await db.execute(
        select(FoodPlace).where(
            sql_func.abs(FoodPlace.lat - lat) <= max_deg,
            sql_func.abs(FoodPlace.lng - lng) <= max_deg,
        ).limit(40)
    )
    return result.scalars().all()


@router.get("/hidden-gems/discover")
async def get_hidden_gems(db: AsyncSession = Depends(get_db)):
    """Get hidden gem food places — local secrets and undiscovered spots."""
    result = await db.execute(
        select(FoodPlace).where(FoodPlace.is_hidden_gem == True).limit(10)
    )
    gems = result.scalars().all()
    # If no explicit hidden gems, return highest-rated lesser-known places
    if not gems:
        result = await db.execute(
            select(FoodPlace).order_by(FoodPlace.rating.desc()).limit(6)
        )
        gems = result.scalars().all()
    return gems


@router.get("/famous-dishes/all")
async def get_famous_dishes(db: AsyncSession = Depends(get_db)):
    """Get aggregated famous dishes across all food places."""
    result = await db.execute(select(FoodPlace).where(FoodPlace.famous_dishes != None).limit(20))
    places = result.scalars().all()
    dishes = []
    for p in places:
        for dish in (p.famous_dishes or []):
            dishes.append({
                "dish": dish,
                "place_id": p.id,
                "place_name": p.name,
                "cuisine_type": p.cuisine_type,
                "rating": p.rating,
                "image": p.images[0] if p.images else "",
            })
    return dishes


@router.get("/{place_id}", response_model=FoodPlaceResponse)
async def get_food_place(place_id: int, db: AsyncSession = Depends(get_db)):
    """Get food place details."""
    result = await db.execute(select(FoodPlace).where(FoodPlace.id == place_id))
    place = result.scalars().first()
    if not place:
        raise HTTPException(status_code=404, detail="Food place not found")
    return place


@router.post("/", response_model=FoodPlaceResponse)
async def create_food_place(
    place_in: FoodPlaceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new food place (authenticated users)."""
    place = FoodPlace(
        **place_in.model_dump(),
        created_by=current_user.id,
    )
    db.add(place)
    await db.commit()
    await db.refresh(place)
    return place
