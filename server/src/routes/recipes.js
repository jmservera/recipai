import { Router } from 'express';
import db, { mapRecipe, serializeIngredients } from '../db.js';

const router = Router();

const baseSelect = `
  SELECT id, title, description, ingredients, instructions, created_at
  FROM recipes
`;

function parseRecipeId(value) {
  const recipeId = Number.parseInt(value, 10);
  return Number.isInteger(recipeId) && recipeId > 0 ? recipeId : null;
}

function normalizeRecipePayload(payload = {}) {
  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const instructions = typeof payload.instructions === 'string' ? payload.instructions.trim() : '';
  const ingredients = Array.isArray(payload.ingredients)
    ? payload.ingredients.map((ingredient) => String(ingredient).trim()).filter(Boolean)
    : null;

  if (!title) {
    return { error: 'Recipe title is required.' };
  }

  if (!ingredients || ingredients.length === 0) {
    return { error: 'Provide at least one ingredient.' };
  }

  return {
    data: {
      title,
      description,
      ingredients,
      instructions,
    },
  };
}

router.get('/', (req, res) => {
  const ingredient = typeof req.query.ingredient === 'string' ? req.query.ingredient.trim().toLowerCase() : '';
  const query = ingredient
    ? `${baseSelect} WHERE LOWER(ingredients) LIKE ? ORDER BY datetime(created_at) DESC, id DESC`
    : `${baseSelect} ORDER BY datetime(created_at) DESC, id DESC`;
  const rows = ingredient
    ? db.prepare(query).all(`%${ingredient}%`)
    : db.prepare(query).all();

  res.json(rows.map(mapRecipe));
});

router.get('/:id', (req, res) => {
  const recipeId = parseRecipeId(req.params.id);

  if (!recipeId) {
    return res.status(400).json({ message: 'Recipe id must be a positive integer.' });
  }

  const recipe = mapRecipe(db.prepare(`${baseSelect} WHERE id = ?`).get(recipeId));

  if (!recipe) {
    return res.status(404).json({ message: 'Recipe not found.' });
  }

  return res.json(recipe);
});

router.post('/', (req, res) => {
  const { data, error } = normalizeRecipePayload(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const result = db.prepare(
    `
      INSERT INTO recipes (title, description, ingredients, instructions)
      VALUES (?, ?, ?, ?)
    `,
  ).run(data.title, data.description, serializeIngredients(data.ingredients), data.instructions);

  const recipe = mapRecipe(db.prepare(`${baseSelect} WHERE id = ?`).get(result.lastInsertRowid));
  return res.status(201).json(recipe);
});

router.put('/:id', (req, res) => {
  const recipeId = parseRecipeId(req.params.id);

  if (!recipeId) {
    return res.status(400).json({ message: 'Recipe id must be a positive integer.' });
  }

  const existingRecipe = mapRecipe(db.prepare(`${baseSelect} WHERE id = ?`).get(recipeId));

  if (!existingRecipe) {
    return res.status(404).json({ message: 'Recipe not found.' });
  }

  const nextPayload = {
    title: req.body.title ?? existingRecipe.title,
    description: req.body.description ?? existingRecipe.description,
    ingredients: req.body.ingredients ?? existingRecipe.ingredients,
    instructions: req.body.instructions ?? existingRecipe.instructions,
  };

  const { data, error } = normalizeRecipePayload(nextPayload);

  if (error) {
    return res.status(400).json({ message: error });
  }

  db.prepare(
    `
      UPDATE recipes
      SET title = ?, description = ?, ingredients = ?, instructions = ?
      WHERE id = ?
    `,
  ).run(data.title, data.description, serializeIngredients(data.ingredients), data.instructions, recipeId);

  const recipe = mapRecipe(db.prepare(`${baseSelect} WHERE id = ?`).get(recipeId));
  return res.json(recipe);
});

router.delete('/:id', (req, res) => {
  const recipeId = parseRecipeId(req.params.id);

  if (!recipeId) {
    return res.status(400).json({ message: 'Recipe id must be a positive integer.' });
  }

  const result = db.prepare('DELETE FROM recipes WHERE id = ?').run(recipeId);

  if (!result.changes) {
    return res.status(404).json({ message: 'Recipe not found.' });
  }

  return res.status(204).send();
});

export default router;
