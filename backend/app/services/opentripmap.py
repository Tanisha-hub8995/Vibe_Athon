import httpx
from typing import Optional, List, Dict, Any
from app.config import settings
import logging

logger = logging.getLogger(__name__)

_cache: Dict[str, Any] = {}
_cache_ttl: Dict[str, float] = {}
CACHE_DURATION = 900


def _get_cached(key: str) -> Optional[Any]:
    import time
    if key in _cache and _cache_ttl.get(key, 0) > time.time():
        return _cache[key]
    return None


def _set_cached(key: str, value: Any):
    import time
    _cache[key] = value
    _cache_ttl[key] = time.time() + CACHE_DURATION


def _build_overpass_attraction_query(lat: float, lng: float, radius: int) -> str:
    return (
        '[out:json][timeout:25];'
        f'(node["tourism"~"attraction|museum|viewpoint|zoo|theme_park"](around:{radius},{lat},{lng});'
        f'way["tourism"~"attraction|museum|viewpoint|zoo|theme_park"](around:{radius},{lat},{lng});'
        f'relation["tourism"~"attraction|museum|viewpoint|zoo|theme_park"](around:{radius},{lat},{lng});'
        f'node["historic"](around:{radius},{lat},{lng});'
        f'way["historic"](around:{radius},{lat},{lng});'
        f'relation["historic"](around:{radius},{lat},{lng});'
        ');out center %d;' % 50
    )


async def _query_overpass(query: str) -> List[Dict[str, Any]]:
    url = "https://overpass-api.de/api/interpreter"
    headers = {"User-Agent": "FoodTrailAI/1.0 (dev@foodtrail.ai)"}
    async with httpx.AsyncClient(timeout=20, headers=headers) as client:
        response = await client.post(url, data={"data": query})
        response.raise_for_status()
        data = response.json()
    return data.get("elements", [])


async def _get_overpass_attractions(lat: float, lng: float, radius: int, limit: int) -> List[Dict]:
    try:
        elements = await _query_overpass(_build_overpass_attraction_query(lat, lng, radius))
    except Exception as e:
        logger.error(f"Overpass attractions error: {e}")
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
            "xid": f"osm:{element.get('type')}:{element.get('id')}",
            "lat": lat_val,
            "lng": lng_val,
            "kinds": tags.get("tourism") or tags.get("historic") or "attraction",
            "distance": element.get("dist", 0),
            "rate": float(tags.get("stars", 0)) if tags.get("stars") else 0,
        })
    return results


async def get_nearby_attractions(
    lat: float, lng: float,
    radius: int = 5000,
    kinds: str = "interesting_places",
    limit: int = 20,
) -> List[Dict]:
    """Get nearby tourist attractions from OpenTripMap."""
    if not settings.OPENTRIPMAP_API_KEY:
        return await _get_overpass_attractions(lat, lng, radius, limit)

    cache_key = f"otm:{lat:.3f},{lng:.3f}:{kinds}"
    cached = _get_cached(cache_key)
    if cached:
        return cached

    try:
        url = f"https://api.opentripmap.com/0.1/en/places/radius"
        params = {
            "radius": radius,
            "lon": lng,
            "lat": lat,
            "kinds": kinds,
            "rate": "2",  # minimum rating
            "limit": limit,
            "apikey": settings.OPENTRIPMAP_API_KEY,
        }
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params)
            data = response.json()

        results = []
        for place in data if isinstance(data, list) else data.get("features", []):
            if isinstance(place, dict) and "properties" in place:
                props = place["properties"]
                geom = place.get("geometry", {}).get("coordinates", [lng, lat])
                results.append({
                    "name": props.get("name", "Unknown"),
                    "xid": props.get("xid", ""),
                    "lat": geom[1] if len(geom) > 1 else lat,
                    "lng": geom[0] if len(geom) > 0 else lng,
                    "kinds": props.get("kinds", ""),
                    "distance": props.get("dist", 0),
                    "rate": props.get("rate", 0),
                })
            elif isinstance(place, dict):
                results.append({
                    "name": place.get("name", "Unknown"),
                    "xid": place.get("xid", ""),
                    "lat": place.get("point", {}).get("lat", lat),
                    "lng": place.get("point", {}).get("lon", lng),
                    "kinds": place.get("kinds", ""),
                    "distance": place.get("dist", 0),
                    "rate": place.get("rate", 0),
                })

        # Filter out unnamed
        results = [r for r in results if r["name"] and r["name"] != "Unknown"]
        _set_cached(cache_key, results)
        return results

    except Exception as e:
        logger.error(f"OpenTripMap error: {e}")
        return await _get_overpass_attractions(lat, lng, radius, limit)


async def get_place_details(xid: str) -> Optional[Dict]:
    """Get detailed info about a tourist attraction."""
    if not settings.OPENTRIPMAP_API_KEY:
        return None

    cache_key = f"otm_detail:{xid}"
    cached = _get_cached(cache_key)
    if cached:
        return cached

    try:
        url = f"https://api.opentripmap.com/0.1/en/places/xid/{xid}"
        params = {"apikey": settings.OPENTRIPMAP_API_KEY}
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params)
            data = response.json()

        result = {
            "name": data.get("name", ""),
            "description": data.get("wikipedia_extracts", {}).get("text", ""),
            "kinds": data.get("kinds", ""),
            "lat": data.get("point", {}).get("lat"),
            "lng": data.get("point", {}).get("lon"),
            "address": data.get("address", {}),
            "wikipedia_url": data.get("wikipedia", ""),
            "image": data.get("image", ""),
            "preview": data.get("preview", {}).get("source", ""),
        }
        _set_cached(cache_key, result)
        return result
    except Exception as e:
        logger.error(f"OpenTripMap detail error: {e}")
        return None


def _get_mock_attractions(lat: float, lng: float) -> List[Dict]:
    return [
        {"name": "Victoria Memorial", "xid": "mock_vm", "lat": lat - 0.01, "lng": lng + 0.005, "kinds": "historical,architecture", "distance": 1500, "rate": 7},
        {"name": "Howrah Bridge", "xid": "mock_hb", "lat": lat + 0.015, "lng": lng - 0.01, "kinds": "architecture,bridges", "distance": 2500, "rate": 7},
        {"name": "Indian Museum", "xid": "mock_im", "lat": lat + 0.003, "lng": lng + 0.002, "kinds": "museums,cultural", "distance": 800, "rate": 6},
        {"name": "Dakshineswar Temple", "xid": "mock_dt", "lat": lat + 0.08, "lng": lng - 0.02, "kinds": "religion,temples", "distance": 12000, "rate": 7},
        {"name": "Princep Ghat", "xid": "mock_pg", "lat": lat - 0.008, "lng": lng - 0.005, "kinds": "historic,waterfront", "distance": 2000, "rate": 5},
        {"name": "Science City", "xid": "mock_sc", "lat": lat - 0.02, "lng": lng + 0.03, "kinds": "museums,science", "distance": 5000, "rate": 6},
    ]
