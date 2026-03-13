import { Router } from 'express';
import db from '../db.js';

const router = Router();

const favoriteSelect = `
  SELECT
    f.id AS favorite_id,
    f.recipe_id AS recipe_id,
    f.created_at AS favorite_created_at,
    r.title AS title,
    r.description AS description,
    r.ingredients AS ingredients,
    r.instructions AS instructions,
    r.created_at AS recipe_created_at
  FROM favorites f
  JOIN recipes r ON r.id = f.recipe_id
`;

function parseFavoriteId(value) {
  const favoriteId = Number.parseInt(value, 10);
  return Number.isInteger(favoriteId) && favoriteId > 0 ? favoriteId : null;
}

function parseFavorite(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.favorite_id,
    recipe_id: row.recipe_id,
    created_at: row.favorite_created_at,
    recipe: {
      id: row.recipe_id,
      title: row.title,
      description: row.description,
      ingredients: JSON.parse(row.ingredients ?? '[]'),
      instructions: row.instructions,
      created_at: row.recipe_created_at,
    },
  };
}

router.get('/', (_req, res) => {
  const favorites = db
    .prepare(`${favoriteSelect} ORDER BY datetime(f.created_at) DESC, f.id DESC`)
    .all()
    .map(parseFavorite);

  res.json(favorites);
});

router.post('/', (req, res) => {
  const recipeId = Number.parseInt(req.body?.recipe_id, 10);

  if (!Number.isInteger(recipeId) || recipeId <= 0) {
    return res.status(400).json({ message: 'recipe_id must be a positive integer.' });
  }

  const recipeExists = db.prepare('SELECT id FROM recipes WHERE id = ?').get(recipeId);

  if (!recipeExists) {
    return res.status(404).json({ message: 'Recipe not found.' });
  }

  const result = db.prepare('INSERT OR IGNORE INTO favorites (recipe_id) VALUES (?)').run(recipeId);

  if (!result.changes) {
    return res.status(409).json({ message: 'Recipe is already in favorites.' });
  }

  const favorite = parseFavorite(
    db.prepare(`${favoriteSelect} WHERE f.recipe_id = ?`).get(recipeId),
  );

  return res.status(201).json(favorite);
});

router.delete('/:id', (req, res) => {
  const favoriteId = parseFavoriteId(req.params.id);

  if (!favoriteId) {
    return res.status(400).json({ message: 'Favorite id must be a positive integer.' });
  }

  const result = db.prepare('DELETE FROM favorites WHERE id = ?').run(favoriteId);

  if (!result.changes) {
    return res.status(404).json({ message: 'Favorite not found.' });
  }

  return res.status(204).send();
});

export default router;
