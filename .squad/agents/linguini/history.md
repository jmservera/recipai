# Linguini — History

## Project Context
- **Project:** recipai — a recipe sharing app
- **Stack:** React (frontend) + Node.js (backend)
- **Features:** Post recipes, search by ingredient, save favorites
- **User:** jmservera
- **Created:** 2026-03-13

## Immediate Work Notes (from Remy & Ego)

**Colette is handling contract fixes first:**
- Favorites endpoint body parameter (`recipe_id`) and duplicate response (`409`)
- See `server/tests/favorites.test.js` for spec details

**Your role (API Polish) follows after Colette:**
- Error message consistency and detail across endpoints
- Request validation and helpful error responses
- Edge case handling beyond the core contract
- Example: ingredient search with empty string, recipe create with invalid data format

**Architecture reference:**
- Express app structure with routes in `server/src/routes/`
- API contract locked to product spec (see `.squad/decisions.md`)

## Learnings
