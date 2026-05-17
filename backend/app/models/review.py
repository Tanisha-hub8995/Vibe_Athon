from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    place_id = Column(Integer, nullable=False, index=True)
    place_type = Column(String(50), nullable=False)  # food, hotel, tourist
    rating = Column(Float, nullable=False)
    comment = Column(Text, default="")
    images = Column(JSON, default=list)
    helpful_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
