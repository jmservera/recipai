# Squad Decisions

## Active Decisions

### Remy Architecture Decisions

**Date:** 2026-03-13  
**Approved by:** jmservera  
**Status:** In effect (MVP scaffold complete)

#### 1. Monorepo structure
- Single repository with npm workspaces at root
- Frontend in `client/`, backend in `server/`
- Root `package.json` bootstraps full app with `npm install`

#### 2. Backend platform
- Node.js with Express.js REST API
- Routes mounted at `/api/recipes` and `/api/favorites`
- Synchronous-friendly for MVP speed

#### 3. Database choice
- SQLite with `better-sqlite3`
- Local storage at `server/data/recipai.db`
- Schema: `recipes` and `favorites` tables, ingredients as JSON text

#### 4. Frontend platform
- React with Vite for fast development and simple build
- `react-router-dom` for page routing
- Vite proxy `/api` traffic to Node server on port `3001`

#### 5. MVP simplicity rules
- No authentication (v1)
- No Redux/Zustand; use React hooks and local state
- Clear CRUD flows and simple API helpers

### Ego Test Strategy

**Date:** 2026-03-13  
**Approved by:** jmservera  
**Status:** In effect (quality gate locked to contract)

#### Strategy
- QA tests locked to product contract, not implementation details
- Favorites tests use `recipe_id` (spec), expect `409 Conflict` on duplicates
- Isolated test database copies under `server/.tmp-tests/` (fresh SQLite per test)

#### Rationale
Requirements define API surface area; tests enforce that contract as a quality gate.

#### Known Issues to Fix
1. Update `POST /api/favorites` to accept `recipe_id` per spec
2. Return `409 Conflict` when duplicate favorite submitted

## Governance

- All meaningful changes require team consensus
- Document architectural decisions here
- Keep history focused on work, decisions focused on direction
