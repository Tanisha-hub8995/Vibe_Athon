from typing import Optional, List, Dict
from app.config import settings
import logging

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are FoodTrail AI, an expert culinary travel assistant specializing in authentic regional Indian food culture. You help users discover:
- Authentic local food spots and hidden gems
- Regional specialties and their history
- Budget-friendly and luxury dining options
- Nearby hotels and tourist attractions
- Create detailed food trail itineraries

Guidelines:
- Be enthusiastic and knowledgeable about Indian cuisine
- Always provide specific, actionable recommendations
- Include practical details like approximate prices, timings, what to order
- Share interesting food history and cultural context
- When creating itineraries, structure them clearly by day/time
- If asked about a specific location, give recommendations relevant to that area
- Use a friendly, conversational tone
- Format responses with clear sections and bullet points when appropriate"""


async def chat_completion(
    messages: List[Dict[str, str]],
    system_prompt: str = SYSTEM_PROMPT,
    max_tokens: int = 1024,
) -> str:
    """Send chat completion request to Groq API."""
    if not settings.GROQ_API_KEY:
        return _mock_response(messages[-1]["content"] if messages else "")

    try:
        from groq import Groq
        client = Groq(api_key=settings.GROQ_API_KEY)

        all_messages = [{"role": "system", "content": system_prompt}] + messages

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=all_messages,
            max_tokens=max_tokens,
            temperature=0.7,
        )
        return response.choices[0].message.content

    except Exception as e:
        logger.error(f"Groq AI error: {e}")
        return _mock_response(messages[-1]["content"] if messages else "")


async def generate_itinerary(
    destination: str,
    days: int = 3,
    budget: str = "medium",
    preferences: Optional[List[str]] = None,
) -> str:
    """Generate a food trail itinerary."""
    pref_text = ", ".join(preferences) if preferences else "local cuisine"
    prompt = f"""Create a detailed {days}-day food trail itinerary for {destination}.
Budget level: {budget}
Food preferences: {pref_text}

For each day, include:
- Morning breakfast spot with what to order
- Mid-morning snack/chai spot
- Lunch restaurant with signature dishes
- Afternoon street food exploration
- Evening dinner recommendation
- Any nearby attractions worth visiting

Include approximate costs, timings, and travel tips between spots."""

    return await chat_completion([{"role": "user", "content": prompt}])


def _mock_response(query: str) -> str:
    """Fallback response when no API key is configured."""
    q = query.lower()
    if "kolkata" in q or "bengali" in q:
        return """## 🍽️ Kolkata Food Recommendations

Here are some must-visit spots:

### 🥇 **Arsalan** - Park Circus
- **Famous for:** Biryani & Chaap
- **Must try:** Mutton Biryani (₹350), Chicken Chaap (₹280)
- **Timing:** 11 AM - 11 PM

### 🥈 **6 Ballygunge Place** - Ballygunge
- **Famous for:** Authentic Bengali Thali
- **Must try:** Bengali Fish Thali (₹450), Chingri Malaikari
- **Timing:** 12 PM - 10:30 PM

### 🥉 **Flurys** - Park Street
- **Famous for:** Colonial-era bakery & breakfast
- **Must try:** English Breakfast (₹550), Rum Ball (₹180)
- **Timing:** 7:30 AM - 10 PM

### 🌟 Hidden Gem: **Kewpie's Kitchen** - Elgin Road
- Run by food historian Rakhi Dasgupta Purnima
- **Must try:** Dak Bangla Chicken, Posto platter
- Reservations recommended!

💡 **Tip:** Start your day at Flurys, explore New Market nearby, lunch at Arsalan, and end with a Bengali thali at 6 Ballygunge Place!"""

    elif "biryani" in q:
        return """## 🍚 Best Biryani Spots

### Kolkata-style Biryani (with potato!)
1. **Arsalan** - Park Circus (₹300-400)
2. **Aminia** - New Market (₹250-350)
3. **Shiraz Golden** - Park Street (₹300-400)

### What makes Kolkata Biryani special?
- Uses **fragrant Basmati rice** with potatoes
- Lighter on spices compared to Hyderabadi
- The potato absorbs all the flavor and is the star!
- Served with **egg** as a bonus

💡 **Pro tip:** Go to Arsalan before 1 PM to avoid the rush!"""

    elif "trail" in q or "itinerary" in q:
        return """## 🗺️ 2-Day Food Trail Suggestion

### Day 1: South Kolkata
- **8:00 AM** - Breakfast at Flurys, Park Street ☕
- **10:00 AM** - Visit Victoria Memorial 🏛️
- **12:30 PM** - Lunch at Arsalan, Park Circus 🍚
- **3:00 PM** - Street food at New Market (Phuchka, Rolls) 🥘
- **7:00 PM** - Dinner at Oh! Calcutta, Forum Mall 🍽️

### Day 2: North Kolkata
- **7:30 AM** - Kachori at Putiram, College Street 🥟
- **9:00 AM** - Explore Kumartuli & Marble Palace 🎭
- **12:00 PM** - Fish curry at Bhojohori Manna 🐟
- **3:00 PM** - Mishti at Balaram Mullick & Radharaman 🍬
- **6:00 PM** - Sunset at Princep Ghat 🌅
- **8:00 PM** - Rolls at Kusum Rolls, Park Street 🌯"""

    elif "hotel" in q:
        return """## 🏨 Hotel Recommendations

### 💎 Luxury
- **The Oberoi Grand** - ₹12,000/night - Central location
- **ITC Royal Bengal** - ₹10,000/night - Modern, great dining

### 💰 Mid-Range
- **The Park Hotel** - ₹5,000/night - Park Street location
- **Hindustan International** - ₹4,500/night - Near Exide

### 🎒 Budget
- **Treebo Trend** - ₹1,500/night - Park Street area
- **OYO Hotels** - ₹800-1,500/night - Multiple locations"""

    else:
        return f"""## 🍽️ FoodTrail AI

I'd love to help you discover amazing food! Here are some things I can do:

- 🔍 **Find authentic food spots** near any location
- 🗺️ **Create food trail itineraries** for your trips
- 🏨 **Recommend hotels** near food spots
- 🏛️ **Suggest tourist attractions** along your food trail
- 📖 **Share food history** and cultural stories

Try asking me:
- "Find the best biryani in Kolkata"
- "Create a 2-day food trail for Kolkata"
- "What are the hidden food gems in Park Street?"
- "Suggest budget hotels near Arsalan"

Where would you like to explore? 🌍"""
