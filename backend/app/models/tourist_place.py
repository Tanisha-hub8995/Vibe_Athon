from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base


class TouristPlace(Base):
    __tablename__ = "tourist_places"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, default="")
    category = Column(String(100), default="general")  # historical, nature, cultural, photography, religious
    rating = Column(Float, default=0.0)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    address = Column(String(500), default="")
    city = Column(String(100), default="", index=True)
    wikipedia_url = Column(String(500), default="")
    images = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    external_id = Column(String(255), default="")
    source = Column(String(50), default="manual")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
