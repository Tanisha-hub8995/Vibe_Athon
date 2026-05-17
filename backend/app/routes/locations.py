from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional

from app.services import geoapify
from app.schemas.places import LocationSearchResponse, GenericPlaceResponse

router = APIRouter()


@router.get("/search", response_model=LocationSearchResponse)
async def search_location(address: str = Query(..., description="Address or place name to geocode")):
    """Geocode an address or landmark into latitude/longitude."""
    location = await geoapify.geocode(address)
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return {
        "lat": location["lat"],
        "lng": location["lng"],
        "formatted": location.get("formatted", address),
        "address": location.get("formatted", ""),
        "city": location.get("city", ""),
        "state": location.get("state", ""),
        "country": location.get("country", ""),
    }


@router.get("/nearby", response_model=List[GenericPlaceResponse])
async def search_nearby_locations(
    lat: float = Query(22.5726),
    lng: float = Query(88.3639),
    radius: int = Query(5000),
    categories: str = Query("catering.restaurant", description="Geoapify place categories"),
    query: Optional[str] = Query(None, description="Optional search text"),
    limit: int = Query(20),
):
    """Search nearby places, restaurants, parks, coworking spaces, and more."""
    results = await geoapify.search_places(lat, lng, radius, categories=categories, limit=limit, query=query)
    return results


@router.get("/restaurant/nearby", response_model=List[GenericPlaceResponse])
async def search_nearby_restaurants(
    lat: float = Query(22.5726),
    lng: float = Query(88.3639),
    radius: int = Query(5000),
    query: Optional[str] = Query(None, description="Search restaurants by name or cuisine"),
    limit: int = Query(20),
):
    return await geoapify.search_places(lat, lng, radius, categories="catering.restaurant", limit=limit, query=query)


@router.get("/spaces/nearby", response_model=List[GenericPlaceResponse])
async def search_nearby_spaces(
    lat: float = Query(22.5726),
    lng: float = Query(88.3639),
    radius: int = Query(5000),
    query: Optional[str] = Query(None, description="Search parks, coworking spaces, cafes, libraries"),
    limit: int = Query(20),
):
    # Public spaces and low-cost locations for work, leisure, and dining.
    categories = "leisure.park,amenity.coworking_space,amenity.community_centre,amenity.library,amenity.cafe"
    return await geoapify.search_places(lat, lng, radius, categories=categories, limit=limit, query=query)
