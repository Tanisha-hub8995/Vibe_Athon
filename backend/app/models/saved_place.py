from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.database import Base


class SavedPlace(Base):
    __tablename__ = "saved_places"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    place_id = Column(Integer, nullable=False)
    place_type = Column(String(50), nullable=False)  # food, hotel, tourist, trail
    created_at = Column(DateTime(timezone=True), server_default=func.now())
