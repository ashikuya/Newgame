# Fleecys - Browser Game PRD

## Original Problem Statement
"https://dev.fleecysgame.com/?devAccess=Flauscher0815! programmiere mir so ein spiel und lege dafür eine github repo an du kannst 24/7 daran arbeiten"

## Architecture
- **Backend**: FastAPI + MongoDB (Motor)
- **Frontend**: React 19 + Tailwind + Framer Motion + Shadcn UI
- **Auth**: JWT-based with httpOnly cookies
- **AI Integration**: OpenAI GPT Image 1 via Emergent LLM Key

## Implemented Features (2026-02-27)

### Layout (Original-Style)
- ✅ Linke Sidebar "Fleecy-Dorf" mit allen Menüpunkten
- ✅ Top-Stats-Bar (Taler, m² frei, Level, Fleecys-Count, Online-Spieler)
- ✅ Rechte Sidebar "Meine Fleecys" Mini-Galerie
- ✅ Premium-Button (für zukünftige Stripe-Integration)

### Core Features
- ✅ Registration & Login mit JWT Cookies
- ✅ 2 Starter Fleecys (Sonnenfussel + Beerenflausch)
- ✅ 250 Taler Startguthaben
- ✅ **Mein Hof**: Ausbaubare Elemente (Wiese, Scheune, Zaun, Weg) mit Level-System
  - Jeder Ausbau +25m² Land + erhöhte Kosten pro Level
- ✅ **Meine Fleecys**: Galerie mit Stats (Hunger/Sauberkeit/Laune)
- ✅ **Fleecy ❤️ Fleecy**: Zuchtstation mit KI-generierten Mischlingen
- ✅ **Brutkasten/Shop**: 4 Ei-Rarities mit verschiedenen Preisen und KI-Prompts
- ✅ **Dorf-Bewohner**: Community mit Spieler-Profilen (klickbar)
- ✅ **Schwarzes Brett**: Bulletin-Board für Spieler-Posts
- ✅ **Mein Profil**: Bio + Lieblingsfarbe (Avatar-Farbe) bearbeitbar
- ✅ Pflege-Aktionen (Füttern/Säubern/Streicheln)

### Backend APIs
- Auth: /api/auth/{register,login,logout,me}
- Fleecys: /api/fleecys, /breed, /:id/care
- Shop: /api/shop/eggs, /buy-egg
- Community: /api/community/{players,activities,players/:username/fleecys}
- Property: /api/property, /property/upgrade
- Board: /api/board (GET, POST)
- Profile: /api/profile (GET, PUT)

## Test Credentials
- Admin: admin@fleecys.de / FlauschAdmin2024!

## Backlog (P1/P2)
### P1
- Stripe Premium-Mitgliedschaft
- Stats-Verfall über Zeit (Hunger sinkt automatisch)
- Fleecy-Markt (Trading zwischen Spielern)
- Fleecy-Post (private messages)

### P2
- Wettbewerbe (Competitions)
- Rummelplatz (Mini-games)
- Fleecy-Club (Premium feature)
- Mobile Optimization
- 15-Jahr-Jubiläum Theming (wie Original)
