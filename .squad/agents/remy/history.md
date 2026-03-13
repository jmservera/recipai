# Remy — History

## Project Context
- **Project:** recipai — a recipe sharing app
- **Stack:** React (frontend) + Node.js (backend)
- **Features:** Post recipes, search by ingredient, save favorites
- **User:** jmservera
- **Created:** 2026-03-13

## Learnings
- Architecture: the repo now uses npm workspaces with a `client/` React + Vite SPA and a `server/` Express + SQLite API, coordinated from the root `package.json`.
- Data pattern: `server/src/db.js` owns SQLite initialization in `server/data/recipai.db`, with recipe ingredients stored as JSON text and favorites kept as a simple global join table for the MVP.
- Frontend pattern: the client uses route-driven pages plus local component state only, with all network access centralized in `client/src/api.js` to keep the MVP simple and avoid extra state libraries.
- User preference: keep the first release lightweight — no authentication, no external database, and no complex state management beyond React hooks.
- Key file paths: `server/src/index.js`, `server/src/routes/recipes.js`, `server/src/routes/favorites.js`, `client/src/App.jsx`, `client/src/pages/Home.jsx`, `client/src/pages/RecipeDetail.jsx`, `client/src/pages/AddRecipe.jsx`, and `client/src/pages/Favorites.jsx`.
