from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base


class Hotel(Base):
    __tablename__ = "hotels"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, default="")
    hotel_type = Column(String(50), default="mid")  # budget, mid, luxury, homestay
    price_per_night = Column(Integer, default=0)
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    address = Column(String(500), default="")
    city = Column(String(100), default="", index=True)
    phone = Column(String(20), default="")
    website = Column(String(500), default="")
    amenities = Column(JSON, default=list)  # ["wifi", "ac", "pool"]
    images = Column(JSON, default=list)
    external_id = Column(String(255), default="")
    source = Column(String(50), default="manual")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
