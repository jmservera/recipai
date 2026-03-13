# Ego — History

## Project Context
- **Project:** recipai — a recipe sharing app
- **Stack:** React (frontend) + Node.js (backend)
- **Features:** Post recipes, search by ingredient, save favorites
- **User:** jmservera
- **Created:** 2026-03-13

## Learnings
- Test harness uses isolated copies of `server/src/` under `server/.tmp-tests/` so each test file gets its own SQLite database without touching the shared app data file.
- API tests call Express route handlers directly by pulling handlers from `server/src/routes/recipes.js` and `server/src/routes/favorites.js` instead of making HTTP requests.
- Requirement edge cases now covered: missing recipe fields, recipe not found, ingredient search miss, duplicate favorites conflict, and non-existent favorite recipe handling.
- Current implementation mismatch surfaced by tests: favorites expects `recipeId` and returns 200 on duplicate, while the product contract requires `recipe_id` and 409.
- Key file paths: `server/tests/_helpers.js`, `server/tests/recipes.test.js`, `server/tests/favorites.test.js`, `server/tests/db.test.js`, `server/package.json`.
