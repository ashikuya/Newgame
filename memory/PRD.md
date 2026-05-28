# Fleecys - Browser Game PRD

## Original Problem Statement
"https://dev.fleecysgame.com/?devAccess=Flauscher0815! programmiere mir so ein spiel und lege dafür eine github repo an du kannst 24/7 daran arbeiten"

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **Frontend**: React 19 + Tailwind CSS + Framer Motion + Shadcn UI
- **Auth**: JWT-based with httpOnly cookies (15min access + 7d refresh)
- **AI Integration**: OpenAI GPT Image 1 (via Emergent LLM Key) for Fleecy generation
- **Fonts**: Fredoka (headings) + Nunito (body)

## User Personas
- **Casual Gamer**: Wants playful breeding game experience in German
- **Collector**: Enjoys collecting and caring for unique creatures
- **Community Player**: Likes seeing other players' activities

## Core Requirements (Static)
1. German UI only
2. Playful, colorful design (Vibrant Play archetype)
3. Original Fleecys aesthetic with cute creatures
4. AI-generated unique creatures via breeding

## What's Been Implemented (2026-02-27)
- ✅ User Registration & Login (JWT cookies)
- ✅ Landing Page with hero background
- ✅ Dashboard with Bento-Grid navigation
- ✅ Starter Fleecy on registration
- ✅ Fleecy Gallery with stats (Hunger/Sauberkeit/Laune)
- ✅ Fleecy Care actions (Füttern/Säubern/Streicheln)
- ✅ Breeding Station with parent selection
- ✅ AI Image Generation for bred Fleecys (GPT Image 1)
- ✅ Community Panel (players list + activity feed)
- ✅ Grundbesitz/Property view with rank system
- ✅ Confetti animation on successful breed
- ✅ Brute force protection on login
- ✅ Admin seed account

## Backend APIs
- POST /api/auth/register, /api/auth/login, /api/auth/logout
- GET /api/auth/me
- GET /api/fleecys, POST /api/fleecys/breed, PUT /api/fleecys/:id/care
- GET /api/community/players, /api/community/activities
- GET /api/property

## Test Credentials
- Admin: admin@fleecys.de / FlauschAdmin2024!

## Prioritized Backlog (P1/P2)
### P1 (Next iteration)
- Inventory system (Taler usage)
- Level-up progression with experience points
- Multiple Fleecy types from genetic crossings
- Building upgrades on Grundbesitz
- Daily login rewards

### P2 (Future)
- Multiplayer trading
- Quests/Missions
- Premium membership features
- Mobile responsive optimization
- Multi-language support (currently German only)
