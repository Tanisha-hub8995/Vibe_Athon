import httpx
from typing import List, Dict, Optional
from app.config import settings
import logging
import random

logger = logging.getLogger(__name__)

FALLBACK_IMAGES = {
    "food": [
        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&fit=crop",
        "https://images.unsplash.com/photo-1606491956689-2ea866880049?w=600&fit=crop",
        "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=600&fit=crop",
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&fit=crop",
        "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&fit=crop",
        "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&fit=crop",
    ],
    "hotel": [
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&fit=crop",
        "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&fit=crop",
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&fit=crop",
    ],
    "tourist": [
        "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&fit=crop",
        "https://images.unsplash.com/photo-1548013146-72479768bada?w=600&fit=crop",
        "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&fit=crop",
    ],
}


async def search_photos(query: str, count: int = 5, category: str = "food") -> List[str]:
    if not settings.UNSPLASH_ACCESS_KEY:
        return get_fallback_images(category, count)
    try:
        url = "https://api.unsplash.com/search/photos"
        params = {"query": query, "per_page": count, "orientation": "landscape"}
        headers = {"Authorization": f"Client-ID {settings.UNSPLASH_ACCESS_KEY}"}
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params, headers=headers)
            data = response.json()
        return [photo["urls"]["regular"] for photo in data.get("results", [])]
    except Exception as e:
        logger.error(f"Unsplash error: {e}")
        return get_fallback_images(category, count)


def get_fallback_images(category: str = "food", count: int = 3) -> List[str]:
    images = FALLBACK_IMAGES.get(category, FALLBACK_IMAGES["food"])
    return random.sample(images, min(count, len(images)))
