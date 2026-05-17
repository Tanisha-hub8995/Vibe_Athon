# 🍽️ FoodTrail AI

> **TECHNOTHON VIBE-ATHON 2026** — Discover Authentic Regional Food Culture with AI

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.3-38B2AC?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript)](https://typescriptlang.org)

FoodTrail AI is a premium full-stack web application that helps users discover authentic regional food culture, hidden local food spots, nearby tourist attractions, hotels, and provides intelligent AI-powered travel-food assistance.

## ✨ Features

### 🔍 Discover Nearby Authentic Foods
- Nearby authentic food spots with real data
- Street food discovery & hidden gems
- Cuisine-wise filtering
- Geo-based recommendations

### 🏨 Nearby Hotels
- Budget to luxury hotel discovery
- Distance from food spots
- Amenities & pricing info

### 🏛️ Tourist Attractions
- Nearby historical, cultural & nature spots
- Wikipedia integration
- Direction links

### 🤖 AI Assistant (Groq-powered)
- ChatGPT-like conversational interface
- Food recommendations
- Itinerary generation
- Regional food history & culture
- Suggested prompts

### 🗺️ Interactive Smart Map
- Leaflet.js powered
- Live GPS location
- Color-coded markers (food/hotel/attraction)
- Animated fly-to transitions
- Map/List view toggle

### 🛤️ Food Trails
- Create curated food journeys
- Browse community trails
- Timeline-style trail visualization
- Like & share trails

### 👤 User System
- JWT authentication
- User profiles
- Saved places
- Reviews & ratings

### 🎨 Premium UI/UX
- Dark & light mode
- Glassmorphism + neumorphism design
- Framer Motion animations
- Mobile-first responsive
- Bottom navigation (mobile)
- Loading skeletons
- PWA ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+

### Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Backend
```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload
# → http://localhost:8000
# API docs → http://localhost:8000/docs
```

### Demo Login
- **Username:** `foodie_explorer`
- **Password:** `demo123`

## 🔑 API Keys (Optional)

The app works with mock data out of the box. For real data, add these to `backend/.env`:

| Service | Free Tier | Get Key |
|---------|-----------|---------|
| Groq AI | ✅ | [console.groq.com](https://console.groq.com/keys) |
| Geoapify | ✅ | [geoapify.com](https://www.geoapify.com/) |
| OpenTripMap | ✅ | [opentripmap.io](https://opentripmap.io/) |
| Unsplash | ✅ | [unsplash.com/developers](https://unsplash.com/developers) |

## 🏗️ Tech Stack

### Frontend
- React 19 + Vite 8
- TypeScript 6
- Tailwind CSS 4
- Framer Motion
- React Router 7
- TanStack Query
- Zustand (state)
- Leaflet.js (maps)
- Lucide Icons
- Axios

### Backend
- Python FastAPI
- SQLAlchemy (async)
- JWT Authentication
- Pydantic validation
- Groq AI SDK
- httpx (async HTTP)

### Database
- SQLite (default, zero-config)
- MySQL 8 (production, via Docker)

## 📁 Project Structure

```
Vibe/
├── frontend/
│   ├── src/
│   │   ├── pages/          # 15 pages
│   │   ├── components/     # Reusable UI components
│   │   ├── store/          # Zustand stores
│   │   ├── services/       # API service layer
│   │   ├── contexts/       # React contexts
│   │   ├── lib/            # Utilities
│   │   ├── App.tsx         # Router + providers
│   │   └── index.css       # Design system
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── models/         # SQLAlchemy models (10)
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── routes/         # API routes (7 modules)
│   │   ├── services/       # External API integrations
│   │   ├── auth/           # JWT authentication
│   │   ├── seed.py         # Sample data
│   │   └── main.py         # FastAPI app
│   └── requirements.txt
├── docker-compose.yml
└── README.md
```

## 🐳 Docker Deployment

```bash
docker-compose up -d
# MySQL: localhost:3306
# Backend: localhost:8000
# Frontend: localhost:5173
```

## 📱 Pages

1. **Splash Screen** — Animated logo + progress bar
2. **Onboarding** — 3-step feature tour
3. **Login/Register** — Glassmorphism auth forms
4. **Home Feed** — Search, categories, food grid, trails, hotels
5. **Explore Map** — Full-screen Leaflet map with markers
6. **Food Details** — Hero image, tabs, reviews, nearby slider
7. **Hotel Details** — Pricing, amenities, directions
8. **Tourist Details** — Category badge, Wikipedia, directions
9. **AI Chat** — ChatGPT-like interface with suggestions
10. **Food Trails** — Browse & create curated journeys
11. **Trail Details** — Timeline visualization
12. **Profile** — Stats, saved items, settings
13. **Search** — Live search with trending suggestions
14. **Settings** — Theme toggle, preferences

## 📄 License

Built for TECHNOTHON VIBE-ATHON 2026 Hackathon.
# Vibe_Athon
