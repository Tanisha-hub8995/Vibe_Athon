from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ========== Food Place ==========
class FoodPlaceBase(BaseModel):
    name: str
    description: Optional[str] = ""
    cuisine_type: Optional[str] = ""
    price_range: Optional[int] = 2
    lat: float
    lng: float
    address: Optional[str] = ""
    city: Optional[str] = ""
    state: Optional[str] = ""


class FoodPlaceCreate(FoodPlaceBase):
    famous_dishes: Optional[List[str]] = []
    story_history: Optional[str] = ""
    images: Optional[List[str]] = []
    tags: Optional[List[str]] = []
    is_hidden_gem: Optional[bool] = False


class FoodPlaceResponse(FoodPlaceBase):
    id: int
    rating: float
    total_reviews: int
    district: str
    phone: str
    website: str
    opening_hours: str
    famous_dishes: list
    story_history: str
    images: list
    tags: list
    is_hidden_gem: bool
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


class LocationSearchResponse(BaseModel):
    lat: float
    lng: float
    formatted: str
    address: Optional[str] = ""
    city: Optional[str] = ""
    state: Optional[str] = ""
    country: Optional[str] = ""


class GenericPlaceResponse(BaseModel):
    name: str
    lat: float
    lng: float
    address: Optional[str] = ""
    city: Optional[str] = ""
    state: Optional[str] = ""
    categories: Optional[List[str]] = []
    distance: Optional[int] = 0
    source: str
    external_id: Optional[str] = ""

    class Config:
        from_attributes = True


# ========== Hotel ==========
class HotelBase(BaseModel):
    name: str
    description: Optional[str] = ""
    hotel_type: Optional[str] = "mid"
    lat: float
    lng: float
    address: Optional[str] = ""
    city: Optional[str] = ""


class HotelCreate(HotelBase):
    price_per_night: Optional[int] = 0
    amenities: Optional[List[str]] = []
    images: Optional[List[str]] = []


class HotelResponse(HotelBase):
    id: int
    price_per_night: int
    rating: float
    total_reviews: int
    phone: str
    website: str
    amenities: list
    images: list
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


# ========== Tourist Place ==========
class TouristPlaceBase(BaseModel):
    name: str
    description: Optional[str] = ""
    category: Optional[str] = "general"
    lat: float
    lng: float
    address: Optional[str] = ""
    city: Optional[str] = ""


class TouristPlaceCreate(TouristPlaceBase):
    images: Optional[List[str]] = []
    tags: Optional[List[str]] = []


class TouristPlaceResponse(TouristPlaceBase):
    id: int
    rating: float
    wikipedia_url: str
    images: list
    tags: list
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


# ========== Review ==========
class ReviewCreate(BaseModel):
    place_id: int
    place_type: str
    rating: float
    comment: Optional[str] = ""
    images: Optional[List[str]] = []


class ReviewResponse(BaseModel):
    id: int
    user_id: int
    place_id: int
    place_type: str
    rating: float
    comment: str
    images: list
    helpful_count: int
    created_at: datetime
    username: Optional[str] = ""
    avatar_url: Optional[str] = ""

    class Config:
        from_attributes = True


# ========== Food Trail ==========
class TrailStop(BaseModel):
    place_id: int
    place_type: str
    order: int
    note: Optional[str] = ""


class FoodTrailCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    cover_image: Optional[str] = ""
    stops: List[TrailStop] = []
    region: Optional[str] = ""
    cuisine_focus: Optional[str] = ""
    estimated_time: Optional[str] = ""


class FoodTrailResponse(BaseModel):
    id: int
    title: str
    description: str
    cover_image: str
    creator_id: int
    stops: list
    region: str
    cuisine_focus: str
    estimated_time: str
    is_public: bool
    likes_count: int
    saves_count: int
    created_at: datetime
    creator_username: Optional[str] = ""
    creator_avatar: Optional[str] = ""

    class Config:
        from_attributes = True


# ========== Chat ==========
class ChatMessage(BaseModel):
    role: str  # user, assistant
    content: str


class ChatRequest(BaseModel):
    message: str
    chat_id: Optional[int] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    city: Optional[str] = None


class ChatResponse(BaseModel):
    chat_id: int
    response: str
    title: str


class ChatHistoryResponse(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    message_count: int = 0

    class Config:
        from_attributes = True


# ========== Saved Place ==========
class SavedPlaceCreate(BaseModel):
    place_id: int
    place_type: str


class SavedPlaceResponse(BaseModel):
    id: int
    place_id: int
    place_type: str
    created_at: datetime

    class Config:
        from_attributes = True


# ========== Social ==========
class CommunityPostCreate(BaseModel):
    content: str
    images: Optional[List[str]] = []
    place_id: Optional[int] = None
    place_type: Optional[str] = ""


class CommunityPostResponse(BaseModel):
    id: int
    user_id: int
    content: str
    images: list
    place_id: Optional[int] = None
    place_type: str
    likes_count: int
    comments_count: int
    created_at: datetime
    username: Optional[str] = ""
    avatar_url: Optional[str] = ""
    is_liked: Optional[bool] = False

    class Config:
        from_attributes = True


class CommentCreate(BaseModel):
    content: str


class CommentResponse(BaseModel):
    id: int
    user_id: int
    post_id: int
    content: str
    created_at: datetime
    username: Optional[str] = ""
    avatar_url: Optional[str] = ""

    class Config:
        from_attributes = True
