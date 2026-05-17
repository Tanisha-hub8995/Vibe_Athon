"""Seed database with sample data for FoodTrail AI."""
from sqlalchemy.future import select
from app.database import AsyncSessionLocal
from app.models.food_place import FoodPlace
from app.models.hotel import Hotel
from app.models.tourist_place import TouristPlace
from app.models.food_trail import FoodTrail
from app.models.user import User
from app.auth.security import get_password_hash


async def seed_data():
    async with AsyncSessionLocal() as db:
        # Check if already seeded (check for demo user)
        result = await db.execute(select(User).where(User.username == "foodie_explorer"))
        if result.scalars().first():
            return

        # Demo user
        demo = User(
            email="demo@foodtrail.ai", username="foodie_explorer",
            full_name="Demo User", hashed_password=get_password_hash("demo123"),
            bio="Passionate food explorer 🍽️", avatar_url="",
            preferences={"cuisines": ["Bengali", "Mughlai", "Street Food"]}
        )
        db.add(demo)

        # Food Places (Kolkata focused)
        places = [
            FoodPlace(
                name="Arsalan", description="Iconic Kolkata restaurant famous for its Lucknowi-style biryani and chaap. A must-visit for biryani lovers.",
                cuisine_type="Mughlai", price_range=2, rating=4.5, total_reviews=2840,
                lat=22.5398, lng=88.3596, address="Park Circus, Kolkata",
                city="Kolkata", state="West Bengal", district="South Kolkata",
                phone="+91 33 2229 7878", opening_hours="11:00 AM - 11:00 PM",
                famous_dishes=["Mutton Biryani", "Chicken Chaap", "Mutton Chaap", "Firni"],
                story_history="Founded in 1960, Arsalan has been serving Kolkata's finest biryani for over 60 years. The restaurant's biryani recipe is a closely guarded family secret, featuring fragrant basmati rice, tender meat, and the signature Kolkata touch — perfectly cooked potatoes.",
                images=["https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&fit=crop"],
                tags=["biryani", "mughlai", "iconic", "must-visit"], is_hidden_gem=False,
            ),
            FoodPlace(
                name="6 Ballygunge Place", description="Authentic Bengali cuisine in a colonial-era setting. Known for traditional Bengali thali and fish preparations.",
                cuisine_type="Bengali", price_range=3, rating=4.3, total_reviews=1560,
                lat=22.5285, lng=88.3654, address="Ballygunge Place, Kolkata",
                city="Kolkata", state="West Bengal", district="South Kolkata",
                opening_hours="12:00 PM - 10:30 PM",
                famous_dishes=["Bengali Fish Thali", "Chingri Malaikari", "Kosha Mangsho", "Mishti Doi"],
                story_history="Housed in a restored colonial bungalow, this restaurant brings alive the flavors of a traditional Bengali kitchen. Every dish tells a story of Bengal's rich culinary heritage.",
                images=["https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&fit=crop"],
                tags=["bengali", "thali", "traditional", "colonial"], is_hidden_gem=False,
            ),
            FoodPlace(
                name="Kewpie's Kitchen", description="Hidden gem run by food historian Rakhi Dasgupta. Authentic home-style Bengali cooking in a quaint setting.",
                cuisine_type="Bengali", price_range=3, rating=4.6, total_reviews=890,
                lat=22.5367, lng=88.3512, address="2, Elgin Lane, Kolkata",
                city="Kolkata", state="West Bengal", district="South Kolkata",
                opening_hours="12:30 PM - 3:00 PM, 7:00 PM - 10:00 PM",
                famous_dishes=["Dak Bangla Chicken", "Posto Platter", "Bhetki Paturi", "Sandesh"],
                story_history="Kewpie's Kitchen is a labor of love by Rakhi Dasgupta Purnima, who transformed her family home into a restaurant to preserve forgotten Bengali recipes. Each dish is prepared with recipes passed down through generations.",
                images=["https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&fit=crop"],
                tags=["bengali", "hidden-gem", "home-style", "historical"], is_hidden_gem=True,
            ),
            FoodPlace(
                name="Dada Boudi", description="Beloved Kolkata restaurant known for its signature Biriyani, street food classics and late-night local eats.",
                cuisine_type="Street Food", price_range=1, rating=4.4, total_reviews=1120,
                lat=22.5729, lng=88.3634, address="530, New Market Area, Kolkata",
                city="Kolkata", state="West Bengal", district="Esplanade",
                opening_hours="11:00 AM - 11:30 PM",
                famous_dishes=["Biriyani", "Chicken Roll", "Egg Roll", "Schezwan Noodles"],
                story_history="Dada Boudi is a local favorite for biriyani lovers. The no-frills eatery is popular with students, office-goers, and visitors looking for authentic Kolkata fast food.",
                images=["https://images.unsplash.com/photo-1607335973702-7cd2cfa0a65b?w=600&fit=crop"],
                tags=["street-food", "rolls", "late-night", "iconic"], is_hidden_gem=False,
            ),
            FoodPlace(
                name="Flurys", description="Kolkata's most iconic tea room since 1927. Famous for breakfast, pastries, and colonial charm.",
                cuisine_type="Bakery & Cafe", price_range=3, rating=4.4, total_reviews=3200,
                lat=22.5518, lng=88.3527, address="Park Street, Kolkata",
                city="Kolkata", state="West Bengal", district="Park Street",
                opening_hours="7:30 AM - 10:00 PM",
                famous_dishes=["English Breakfast", "Rum Ball", "Chicken Puff", "Hot Chocolate"],
                story_history="Established in 1927 by Mr. and Mrs. J. Flury from Switzerland, this iconic tea room has been a part of Kolkata's cultural fabric for nearly a century. It survived wars, famines, and political upheaval to remain the city's most beloved breakfast spot.",
                images=["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&fit=crop"],
                tags=["cafe", "bakery", "heritage", "breakfast", "park-street"], is_hidden_gem=False,
            ),
            FoodPlace(
                name="Nizam's Restaurant", description="Birthplace of the Kolkata Kathi Roll. Since 1932, this legendary spot has been wrapping magic in parathas.",
                cuisine_type="Mughlai", price_range=1, rating=4.2, total_reviews=1890,
                lat=22.5601, lng=88.3512, address="23/24, Hogg Street, New Market, Kolkata",
                city="Kolkata", state="West Bengal", district="New Market",
                opening_hours="12:00 PM - 11:00 PM",
                famous_dishes=["Kathi Roll", "Double Egg Roll", "Mutton Roll", "Chicken Tikka Roll"],
                story_history="Nizam's invented the Kathi Roll in 1932 when British customers wanted a way to eat kebabs without getting their hands dirty. The solution? Wrap it in a paratha! This simple innovation became one of India's most popular street foods.",
                images=["https://images.unsplash.com/photo-1567337710282-00832b415979?w=600&fit=crop"],
                tags=["street-food", "rolls", "legendary", "heritage"], is_hidden_gem=False,
            ),
            FoodPlace(
                name="Balaram Mullick & Radharaman Mullick", description="Kolkata's most famous sweet shop. The name synonymous with Bengali mishti since 1885.",
                cuisine_type="Sweets & Desserts", price_range=2, rating=4.7, total_reviews=2100,
                lat=22.5725, lng=88.3639, address="2, Paddapukur Road, Bhowanipore, Kolkata",
                city="Kolkata", state="West Bengal", district="Bhowanipore",
                opening_hours="7:00 AM - 10:30 PM",
                famous_dishes=["Sandesh", "Rasogolla", "Mishti Doi", "Nolen Gurer Sandesh", "Sitabhog"],
                story_history="Established in 1885, Balaram Mullick has been crafting Bengal's finest sweets for over 135 years. Their nolen gurer sandesh during winter is a Kolkata ritual that draws people from across the country.",
                images=["https://images.unsplash.com/photo-1645696301019-35adcc18fc89?w=600&fit=crop"],
                tags=["sweets", "desserts", "heritage", "must-visit"], is_hidden_gem=False,
            ),
            FoodPlace(
                name="Paramount Sherbet", description="A tiny corner shop that's been serving Kolkata's most refreshing drinks since 1918. Their secret-recipe sherbets are legendary.",
                cuisine_type="Beverages", price_range=1, rating=4.4, total_reviews=1350,
                lat=22.5651, lng=88.3509, address="College Street, Kolkata",
                city="Kolkata", state="West Bengal", district="College Street",
                opening_hours="10:00 AM - 8:30 PM",
                famous_dishes=["Doi Sherbet", "Nolen Gur Milk Shake", "Mango Sherbet", "Badam Milk"],
                story_history="Paramount has been quenching Kolkata's thirst since 1918. Located in the intellectual hub of College Street, it has been a favorite of students, professors, and poets for over a century. Their doi sherbet recipe is a closely guarded family secret.",
                images=["https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&fit=crop"],
                tags=["beverages", "heritage", "hidden-gem", "college-street"], is_hidden_gem=True,
            ),
            FoodPlace(
                name="Mitra Cafe", description="A 90-year-old no-frills eatery in North Kolkata serving the city's best fish fry and cutlets. Known only to true locals.",
                cuisine_type="Bengali Street Food", price_range=1, rating=4.3, total_reviews=670,
                lat=22.5981, lng=88.3682, address="Golabari, Salkia, Howrah",
                city="Kolkata", state="West Bengal", district="Howrah",
                opening_hours="4:00 PM - 10:00 PM",
                famous_dishes=["Fish Fry", "Mutton Cutlet", "Egg Devil", "Chicken Kabiraji"],
                story_history="Mitra Cafe has been a hidden legend since the 1930s. Tucked in a narrow lane, this unassuming shop draws crowds for its perfectly crispy fish fry and melt-in-your-mouth cutlets. No fancy decor — just pure, honest food that speaks for itself.",
                images=["https://images.unsplash.com/photo-1606491956689-2ea866880049?w=600&fit=crop"],
                tags=["street-food", "hidden-gem", "fish-fry", "local-favorite"], is_hidden_gem=True,
            ),
            FoodPlace(
                name="Chitto Babu's Sweet Shop", description="An obscure sweet shop in a bylane that makes the most divine chomchom and pantua in all of Bengal.",
                cuisine_type="Sweets", price_range=1, rating=4.8, total_reviews=320,
                lat=22.5445, lng=88.3510, address="Bhowanipore, Kolkata",
                city="Kolkata", state="West Bengal", district="Bhowanipore",
                opening_hours="8:00 AM - 9:00 PM",
                famous_dishes=["Chomchom", "Pantua", "Langcha", "Kheer Kadam"],
                story_history="While tourists flock to famous sweet shops, the real connoisseurs head to Chitto Babu's. This fourth-generation sweet maker uses clay ovens and century-old recipes. Their chomchom is often called the best in Bengal by food historians.",
                images=["https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=600&fit=crop"],
                tags=["sweets", "hidden-gem", "artisanal", "local-secret"], is_hidden_gem=True,
            ),
        ]
        for p in places:
            db.add(p)

        # Hotels
        hotels = [
            Hotel(name="The Oberoi Grand", description="Luxury heritage hotel in the heart of Kolkata", hotel_type="luxury", price_per_night=12000, rating=4.7, lat=22.5571, lng=88.3516, address="15, Jawaharlal Nehru Road", city="Kolkata", amenities=["WiFi", "Pool", "Spa", "Restaurant", "Bar", "Gym"], images=["https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&fit=crop"]),
            Hotel(name="ITC Royal Bengal", description="Premium 5-star hotel with world-class dining", hotel_type="luxury", price_per_night=10000, rating=4.6, lat=22.5139, lng=88.3959, address="1, JBS Haldane Avenue", city="Kolkata", amenities=["WiFi", "Pool", "Spa", "Multiple Restaurants", "Business Center"], images=["https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&fit=crop"]),
            Hotel(name="The Park Kolkata", description="Boutique hotel on Park Street", hotel_type="mid", price_per_night=5500, rating=4.3, lat=22.5518, lng=88.3535, address="17, Park Street", city="Kolkata", amenities=["WiFi", "Restaurant", "Bar", "Rooftop"], images=["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&fit=crop"]),
            Hotel(name="Treebo Trend Park Palace", description="Budget-friendly hotel near Park Street", hotel_type="budget", price_per_night=1800, rating=3.8, lat=22.5525, lng=88.3544, address="Park Street Area", city="Kolkata", amenities=["WiFi", "AC", "Room Service"], images=["https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&fit=crop"]),
        ]
        for h in hotels:
            db.add(h)

        # Tourist Places
        tourists = [
            TouristPlace(name="Victoria Memorial", description="Iconic white marble monument built in memory of Queen Victoria. Houses a museum with colonial-era artifacts.", category="historical", rating=4.5, lat=22.5448, lng=88.3426, city="Kolkata", images=["https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&fit=crop"], tags=["historical", "architecture", "museum"]),
            TouristPlace(name="Howrah Bridge", description="The iconic cantilever bridge over the Hooghly River, an engineering marvel and symbol of Kolkata.", category="historical", rating=4.3, lat=22.5851, lng=88.3468, city="Kolkata", images=["https://images.unsplash.com/photo-1548013146-72479768bada?w=600&fit=crop"], tags=["architecture", "bridge", "iconic"]),
            TouristPlace(name="Indian Museum", description="The oldest and largest museum in India, founded in 1814.", category="cultural", rating=4.2, lat=22.5580, lng=88.3509, city="Kolkata", images=["https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&fit=crop"], tags=["museum", "cultural", "historical"]),
            TouristPlace(name="Dakshineswar Kali Temple", description="Historic Hindu temple on the east bank of the Hooghly River.", category="cultural", rating=4.6, lat=22.6549, lng=88.3575, city="Kolkata", images=["https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&fit=crop"], tags=["temple", "religious", "historical"]),
        ]
        for t in tourists:
            db.add(t)

        # Food Trails
        trail1 = FoodTrail(
            title="Kolkata Mughlai Food Trail", description="Explore the best Mughlai cuisine Kolkata has to offer — from legendary biryani to melt-in-mouth chaap.", cover_image="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&fit=crop", creator_id=1,
            stops=[{"place_id": 1, "place_type": "food", "order": 1, "note": "Start with Arsalan's iconic biryani"}, {"place_id": 5, "place_type": "food", "order": 2, "note": "Kathi rolls at Nizam's"}],
            region="Kolkata", cuisine_focus="Mughlai", estimated_time="Half day", likes_count=42,
        )
        trail2 = FoodTrail(
            title="Bengali Sweet Trail", description="A journey through Kolkata's legendary sweet shops and the stories behind Bengal's most beloved mishti.", cover_image="https://images.unsplash.com/photo-1645696301019-35adcc18fc89?w=600&fit=crop", creator_id=1,
            stops=[{"place_id": 6, "place_type": "food", "order": 1, "note": "Start at Balaram Mullick for sandesh"}, {"place_id": 2, "place_type": "food", "order": 2, "note": "End with mishti doi at 6 Ballygunge"}],
            region="Kolkata", cuisine_focus="Desserts", estimated_time="3 hours", likes_count=28,
        )
        db.add(trail1)
        db.add(trail2)

        await db.commit()
        print("✅ Database seeded successfully!")
