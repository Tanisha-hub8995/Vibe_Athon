from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON, Boolean
from sqlalchemy.sql import func
from app.database import Base


class FoodPlace(Base):
    __tablename__ = "food_places"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, default="")
    cuisine_type = Column(String(100), default="", index=True)
    price_range = Column(Integer, default=2)  # 1-4 (₹ to ₹₹₹₹)
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    address = Column(String(500), default="")
    city = Column(String(100), default="", index=True)
    state = Column(String(100), default="", index=True)
    district = Column(String(100), default="")
    phone = Column(String(20), default="")
    website = Column(String(500), default="")
    opening_hours = Column(String(255), default="")
    famous_dishes = Column(JSON, default=list)  # ["Biryani", "Kebab"]
    story_history = Column(Text, default="")
    images = Column(JSON, default=list)  # ["url1", "url2"]
    tags = Column(JSON, default=list)  # ["street-food", "hidden-gem", "family-run"]
    is_hidden_gem = Column(Boolean, default=False)
    external_id = Column(String(255), default="")
    source = Column(String(50), default="manual")  # manual, geoapify, osm
    created_by = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
