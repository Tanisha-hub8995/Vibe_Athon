from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.database import get_db
from app.models.food_trail import FoodTrail
from app.models.user import User
from app.schemas.places import FoodTrailCreate, FoodTrailResponse
from app.auth.security import get_current_user, get_optional_user

router = APIRouter()


@router.get("/", response_model=List[FoodTrailResponse])
async def get_trails(
    region: str = "",
    user: User = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    """Get public food trails."""
    query = select(FoodTrail).where(FoodTrail.is_public == True)
    if region:
        query = query.where(FoodTrail.region.ilike(f"%{region}%"))
    query = query.order_by(FoodTrail.likes_count.desc())
    result = await db.execute(query.limit(20))
    trails = result.scalars().all()

    response = []
    for t in trails:
        creator = await db.execute(select(User).where(User.id == t.creator_id))
        creator = creator.scalars().first()
        response.append(FoodTrailResponse(
            **{c.name: getattr(t, c.name) for c in t.__table__.columns},
            creator_username=creator.username if creator else "",
            creator_avatar=creator.avatar_url if creator else "",
        ))
    return response


@router.post("/", response_model=FoodTrailResponse)
async def create_trail(
    trail_in: FoodTrailCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    trail = FoodTrail(
        title=trail_in.title,
        description=trail_in.description,
        cover_image=trail_in.cover_image,
        creator_id=current_user.id,
        stops=[s.model_dump() for s in trail_in.stops],
        region=trail_in.region,
        cuisine_focus=trail_in.cuisine_focus,
        estimated_time=trail_in.estimated_time,
    )
    db.add(trail)
    await db.commit()
    await db.refresh(trail)
    return FoodTrailResponse(
        **{c.name: getattr(trail, c.name) for c in trail.__table__.columns},
        creator_username=current_user.username,
        creator_avatar=current_user.avatar_url,
    )


@router.get("/{trail_id}", response_model=FoodTrailResponse)
async def get_trail(trail_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(FoodTrail).where(FoodTrail.id == trail_id))
    trail = result.scalars().first()
    if not trail:
        raise HTTPException(status_code=404, detail="Trail not found")
    creator = await db.execute(select(User).where(User.id == trail.creator_id))
    creator = creator.scalars().first()
    return FoodTrailResponse(
        **{c.name: getattr(trail, c.name) for c in trail.__table__.columns},
        creator_username=creator.username if creator else "",
        creator_avatar=creator.avatar_url if creator else "",
    )


@router.post("/{trail_id}/like")
async def toggle_like_trail(
    trail_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(FoodTrail).where(FoodTrail.id == trail_id))
    trail = result.scalars().first()
    if not trail:
        raise HTTPException(status_code=404, detail="Trail not found")
    trail.likes_count = (trail.likes_count or 0) + 1
    await db.commit()
    return {"likes_count": trail.likes_count}
