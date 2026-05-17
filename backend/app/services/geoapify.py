import httpx
from typing import Optional, List, Dict, Any
from app.config import settings
import logging

logger = logging.getLogger(__name__)

# In-memory cache with TTL
_cache: Dict[str, Any] = {}
_cache_ttl: Dict[str, float] = {}

CACHE_DURATION = 900  # 15 minutes


def _get_cached(key: str) -> Optional[Any]:
    import time
    if key in _cache and _cache_ttl.get(key, 0) > time.time():
        return _cache[key]
    return None


def _set_cached(key: str, value: Any):
    import time
    _cache[key] = value
    _cache_ttl[key] = time.time() + CACHE_DURATION


def _build_overpass_address(tags: Dict[str, Any]) -> str:
    parts = []
    if tags.get("addr:housenumber") or tags.get("addr:street"):
        street = ""
        if tags.get("addr:housenumber"):
            street += tags.get("addr:housenumber") + " "
        if tags.get("addr:street"):
            street += tags.get("addr:street")
        parts.append(street.strip())
    if tags.get("addr:city"):
        parts.append(tags.get("addr:city"))
    elif tags.get("addr:town"):
        parts.append(tags.get("addr:town"))
    elif tags.get("addr:village"):
        parts.append(tags.get("addr:village"))
    if tags.get("addr:state"):
        parts.append(tags.get("addr:state"))
    if tags.get("addr:country"):
        parts.append(tags.get("addr:country"))
    return ", ".join([p for p in parts if p])


async def _query_overpass(query: str) -> List[Dict[str, Any]]:
    url = "https://overpass-api.de/api/interpreter"
    headers = {"User-Agent": "FoodTrailAI/1.0 (dev@foodtrail.ai)"}
    async with httpx.AsyncClient(timeout=20, headers=headers) as client:
        response = await client.post(url, data={"data": query})
        response.raise_for_status()
        data = response.json()
    return data.get("elements", [])


async def _search_overpass_places(
    lat: float,
    lng: float,
    radius: int,
    amenities: str,
    limit: int,
    query_text: Optional[str] = None,
) -> List[Dict[str, Any]]:
    clauses = []
    for amenity in amenities.split("|"):
        clauses.extend([
            f"node[amenity=\"{amenity}\"](around:{radius},{lat},{lng});",
            f"way[amenity=\"{amenity}\"](around:{radius},{lat},{lng});",
            f"relation[amenity=\"{amenity}\"](around:{radius},{lat},{lng});",
        ])
    overpass_query = "[out:json][timeout:25];(" + "".join(clauses) + ");out center %d;" % limit

    try:
        elements = await _query_overpass(overpass_query)
    except Exception as e:
        logger.error(f"Overpass search error: {e}")
        return []

    results = []
    for element in elements[:limit]:
        tags = element.get("tags", {})
        name = tags.get("name")
        if not name:
            continue
        lat_val = element.get("lat") or element.get("center", {}).get("lat")
        lng_val = element.get("lon") or element.get("center", {}).get("lon")
        if lat_val is None or lng_val is None:
            continue
        results.append({
            "name": name,
            "lat": lat_val,
            "lng": lng_val,
            "address": _build_overpass_address(tags) or tags.get("addr:full", ""),
            "city": tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village", ""),
            "state": tags.get("addr:state", ""),
            "categories": [tags.get("amenity", "")],
            "distance": element.get("dist", 0),
            "external_id": f"osm:{element.get('type')}:{element.get('id')}",
            "source": "overpass",
        })
    return results


async def _search_overpass_hotels(lat: float, lng: float, radius: int, limit: int) -> List[Dict[str, Any]]:
    return await _search_overpass_places(lat, lng, radius, "hotel|motel|guest_house|hostel", limit)


async def _nominatim_geocode(address: str) -> Optional[Dict[str, Any]]:
    url = "https://nominatim.openstreetmap.org/search"
    params = {"q": address, "format": "json", "limit": 1}
    headers = {"User-Agent": "FoodTrailAI/1.0 (dev@foodtrail.ai)"}
    async with httpx.AsyncClient(timeout=10, headers=headers) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
        data = response.json()
    if not data:
        return None
    result = data[0]
    return {
        "lat": float(result.get("lat", 0)),
        "lng": float(result.get("lon", 0)),
        "formatted": result.get("display_name", ""),
        "city": result.get("address", {}).get("city") or result.get("address", {}).get("town") or result.get("address", {}).get("village"),
        "state": result.get("address", {}).get("state"),
        "country": result.get("address", {}).get("country"),
    }


async def search_places(
    lat: float, lng: float,
    radius: int = 5000,
    categories: str = "catering.restaurant",
    limit: int = 20,
    query: Optional[str] = None,
) -> List[Dict]:
    """Search nearby places using Geoapify Places API."""
    if not settings.GEOAPIFY_API_KEY:
        return await _search_overpass_places(lat, lng, radius, "restaurant|cafe|fast_food|bar|food_court", limit, query)

    cache_key = f"geoapify:{lat:.3f},{lng:.3f}:{categories}:{query}"
    cached = _get_cached(cache_key)
    if cached:
        return cached

    try:
        url = "https://api.geoapify.com/v2/places"
        params = {
            "categories": categories,
            "filter": f"circle:{lng},{lat},{radius}",
            "bias": f"proximity:{lng},{lat}",
            "limit": limit,
            "apiKey": settings.GEOAPIFY_API_KEY,
        }
        if query:
            params["text"] = query

        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()

        results = []
        for feature in data.get("features", []):
            props = feature.get("properties", {})
            categories_list = props.get("categories", [])
            if isinstance(categories_list, str):
                categories_list = [categories_list]
            results.append({
                "name": props.get("name", "Unknown Place"),
                "lat": props.get("lat", lat),
                "lng": props.get("lon", lng),
                "address": props.get("formatted", ""),
                "city": props.get("city", ""),
                "state": props.get("state", ""),
                "categories": categories_list,
                "distance": props.get("distance", 0),
                "external_id": props.get("place_id", ""),
                "source": "geoapify",
            })

        _set_cached(cache_key, results)
        return results

    except Exception as e:
        logger.error(f"Geoapify API error: {e}")
        return await _search_overpass_places(lat, lng, radius, "restaurant|cafe|fast_food|bar|food_court", limit, query)


async def geocode(address: str) -> Optional[Dict]:
    """Geocode an address to coordinates."""
    if not settings.GEOAPIFY_API_KEY:
        return await _nominatim_geocode(address)

    try:
        url = "https://api.geoapify.com/v1/geocode/search"
        params = {
            "text": address,
            "apiKey": settings.GEOAPIFY_API_KEY,
            "limit": 1,
        }
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params)
            data = response.json()

        features = data.get("features", [])
        if features:
            props = features[0].get("properties", {})
            return {
                "lat": props.get("lat"),
                "lng": props.get("lon"),
                "formatted": props.get("formatted", address),
                "city": props.get("city", ""),
                "state": props.get("state", ""),
                "country": props.get("country", ""),
            }
        return None
    except Exception as e:
        logger.error(f"Geocode error: {e}")
        return await _nominatim_geocode(address)


async def search_hotels(lat: float, lng: float, radius: int = 5000, limit: int = 15) -> List[Dict]:
    """Search nearby hotels using Geoapify."""
    if not settings.GEOAPIFY_API_KEY:
        return await _search_overpass_hotels(lat, lng, radius, limit)

    cache_key = f"hotels:{lat:.3f},{lng:.3f}"
    cached = _get_cached(cache_key)
    if cached:
        return cached

    try:
        url = "https://api.geoapify.com/v2/places"
        params = {
            "categories": "accommodation.hotel,accommodation.guest_house,accommodation.hostel",
            "filter": f"circle:{lng},{lat},{radius}",
            "bias": f"proximity:{lng},{lat}",
            "limit": limit,
            "apiKey": settings.GEOAPIFY_API_KEY,
        }
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()

        results = []
        for feature in data.get("features", []):
            props = feature.get("properties", {})
            results.append({
                "name": props.get("name", "Hotel"),
                "lat": props.get("lat", lat),
                "lng": props.get("lon", lng),
                "address": props.get("formatted", ""),
                "city": props.get("city", ""),
                "distance": props.get("distance", 0),
                "external_id": props.get("place_id", ""),
                "source": "geoapify",
            })

        _set_cached(cache_key, results)
        return results
    except Exception as e:
        logger.error(f"Geoapify hotel search error: {e}")
        return await _search_overpass_hotels(lat, lng, radius, limit)


def _get_mock_food_places(lat: float, lng: float) -> List[Dict]:
    """Fallback mock data for food places."""
    return [
        {"name": "Arsalan", "lat": lat + 0.005, "lng": lng + 0.003, "address": "Park Circus, Kolkata", "city": "Kolkata", "state": "West Bengal", "categories": ["restaurant"], "distance": 500, "cuisine_type": "Mughlai", "source": "mock"},
        {"name": "Peter Cat", "lat": lat - 0.002, "lng": lng + 0.001, "address": "Park Street, Kolkata", "city": "Kolkata", "state": "West Bengal", "categories": ["restaurant"], "distance": 800, "cuisine_type": "Continental", "source": "mock"},
        {"name": "6 Ballygunge Place", "lat": lat + 0.008, "lng": lng - 0.004, "address": "Ballygunge, Kolkata", "city": "Kolkata", "state": "West Bengal", "categories": ["restaurant"], "distance": 1200, "cuisine_type": "Bengali", "source": "mock"},
        {"name": "Kewpie's Kitchen", "lat": lat - 0.006, "lng": lng + 0.007, "address": "Elgin Road, Kolkata", "city": "Kolkata", "state": "West Bengal", "categories": ["restaurant"], "distance": 900, "cuisine_type": "Bengali", "source": "mock"},
        {"name": "Flurys", "lat": lat + 0.001, "lng": lng + 0.002, "address": "Park Street, Kolkata", "city": "Kolkata", "state": "West Bengal", "categories": ["bakery", "cafe"], "distance": 300, "cuisine_type": "Bakery", "source": "mock"},
        {"name": "Nizam's", "lat": lat + 0.003, "lng": lng - 0.002, "address": "New Market, Kolkata", "city": "Kolkata", "state": "West Bengal", "categories": ["restaurant"], "distance": 600, "cuisine_type": "Mughlai", "source": "mock"},
    ]


def _get_mock_hotels(lat: float, lng: float) -> List[Dict]:
    """Fallback mock data for hotels."""
    return [
        {"name": "The Oberoi Grand", "lat": lat + 0.002, "lng": lng + 0.001, "address": "Jawaharlal Nehru Rd, Kolkata", "city": "Kolkata", "distance": 400, "source": "mock", "hotel_type": "luxury"},
        {"name": "ITC Royal Bengal", "lat": lat - 0.005, "lng": lng + 0.008, "address": "Action Area, Kolkata", "city": "Kolkata", "distance": 3500, "source": "mock", "hotel_type": "luxury"},
        {"name": "Hotel Hindusthan International", "lat": lat + 0.004, "lng": lng - 0.003, "address": "AJC Bose Road, Kolkata", "city": "Kolkata", "distance": 1200, "source": "mock", "hotel_type": "mid"},
        {"name": "Treebo Trend Park Palace", "lat": lat - 0.003, "lng": lng + 0.004, "address": "Park Street Area, Kolkata", "city": "Kolkata", "distance": 800, "source": "mock", "hotel_type": "budget"},
    ]
