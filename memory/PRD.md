# Fleecys - Browser Game PRD

## Original Problem Statement
"https://dev.fleecysgame.com/?devAccess=Flauscher0815! programmiere mir so ein spiel und lege dafür eine github repo an du kannst 24/7 daran arbeiten"

## Architecture
- **Backend**: FastAPI + MongoDB (Motor)
- **Frontend**: React 19 + Tailwind + Framer Motion + Shadcn UI
- **Auth**: JWT-based with httpOnly cookies
- **AI Integration**: OpenAI GPT Image 1 via Emergent LLM Key
- **Fonts**: Fredoka (headings) + Nunito (body)

## Implemented Features (2026-02-27)
- ✅ Registration & Login mit JWT Cookies
- ✅ Landing Page mit Fantasy Hero Background
- ✅ Dashboard mit 5-Karten Bento-Grid Navigation
- ✅ 2 Starter Fleecys bei Registrierung (Sonnenfussel + Beerenflausch)
- ✅ 250 Taler Startguthaben
- ✅ Fleecy Galerie mit Stats (Hunger/Sauberkeit/Laune)
- ✅ Pflege-Aktionen (Füttern/Säubern/Streicheln)
- ✅ **Ei-Shop mit 4 Rarities** (Gewöhnlich 50T, Selten 200T, Episch 500T, Legendär 1000T)
- ✅ KI-Generierte Fleecys aus Eiern (verschiedene Prompts pro Rarity)
- ✅ Zuchtstation mit KI-generierten Mischlingen
- ✅ Community-Feed (Aktivitäten + Spielerliste)
- ✅ **Spieler-Profile**: Klick auf Spieler/Aktivität öffnet deren Fleecy-Sammlung
- ✅ Grundbesitz-System mit Rang
- ✅ Konfetti-Animationen
- ✅ Brute-Force-Schutz

## Backend APIs
- Auth: /api/auth/{register,login,logout,me}
- Fleecys: /api/fleecys, /api/fleecys/breed, /api/fleecys/:id/care
- Shop: /api/shop/eggs, /api/shop/buy-egg
- Community: /api/community/{players,activities,players/:username/fleecys}
- Property: /api/property

## Test Credentials
- Admin: admin@fleecys.de / FlauschAdmin2024!

## Backlog (P1/P2)
### P1
- Stripe Premium-Mitgliedschaft (exklusive Eier, Schnellzucht)
- Stats-Verfall über Zeit (Hunger sinkt automatisch)
- Level-Progression mit XP
- Trading-System zwischen Spielern

### P2
- Quests/Missionen
- Daily Login Rewards
- Mobile Optimization
- Multi-language Support
