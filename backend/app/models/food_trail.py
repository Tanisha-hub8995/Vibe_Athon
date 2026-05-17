from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, Boolean
from sqlalchemy.sql import func
from app.database import Base


class FoodTrail(Base):
    __tablename__ = "food_trails"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, default="")
    cover_image = Column(String(500), default="")
    creator_id = Column(Integer, nullable=False, index=True)
    stops = Column(JSON, default=list)  # [{"place_id": 1, "place_type": "food", "order": 1, "note": "..."}]
    region = Column(String(100), default="")
    cuisine_focus = Column(String(100), default="")
    estimated_time = Column(String(50), default="")  # "2 days", "4 hours"
    is_public = Column(Boolean, default=True)
    likes_count = Column(Integer, default=0)
    saves_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
