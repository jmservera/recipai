# Colette — History

## Project Context
- **Project:** recipai — a recipe sharing app
- **Stack:** React (frontend) + Node.js (backend)
- **Features:** Post recipes, search by ingredient, save favorites
- **User:** jmservera
- **Created:** 2026-03-13

## Immediate Implementation Notes (from Remy & Ego)

**Architecture locked in:**
- Monorepo with npm workspaces; Express/SQLite backend; React/Vite frontend
- Full scaffold complete with all routes and components
- See `.squad/decisions.md` for architectural decisions

**Contract Mismatches to Fix (from Ego's QA tests):**
1. **Favorites endpoint body:** Use `recipe_id` (snake_case, not camelCase `recipeId`)
2. **Duplicate favorite response:** Return `409 Conflict` (not `200 OK`)
3. Tests in `server/tests/favorites.test.js` are locked to spec; fix implementation to pass

**Key files to update:**
- `server/src/routes/favorites.js` — request body schema and response codes
- Run `npm test` in server/ after fixes to validate

## Learnings
