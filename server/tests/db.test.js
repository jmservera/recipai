import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createIsolatedServerCopy,
  importFromCopy,
  parseIngredients,
} from './_helpers.js';

const serial = { concurrency: false };

async function createDbHarness() {
  const copy = createIsolatedServerCopy();
  let db;

  try {
    const dbModule = await importFromCopy(copy.tempRoot, 'src/db.js');
    db = dbModule.default;

    return {
      db,
      cleanup() {
        if (db && typeof db.close === 'function' && db.open) {
          db.close();
        }
        copy.cleanup();
      },
    };
  } catch (error) {
    if (db && typeof db.close === 'function' && db.open) {
      db.close();
    }
    copy.cleanup();
    throw error;
  }
}

function insertRecipe(db, { title, description, ingredients, instructions }) {
  return db
    .prepare('INSERT INTO recipes (title, description, ingredients, instructions) VALUES (?, ?, ?, ?)')
    .run(title, description, JSON.stringify(ingredients), instructions).lastInsertRowid;
}

test('Database initializes with the correct schema', serial, async () => {
  const harness = await createDbHarness();

  try {
    const tables = harness.db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('recipes', 'favorites') ORDER BY name")
      .all()
      .map((row) => row.name);
    const recipeColumns = harness.db.prepare('PRAGMA table_info(recipes)').all().map((column) => column.name);
    const favoriteColumns = harness.db.prepare('PRAGMA table_info(favorites)').all().map((column) => column.name);

    assert.deepEqual(tables, ['favorites', 'recipes']);
    assert.deepEqual(recipeColumns, ['id', 'title', 'description', 'ingredients', 'instructions', 'created_at']);
    assert.deepEqual(favoriteColumns, ['id', 'recipe_id', 'created_at']);
  } finally {
    harness.cleanup();
  }
});

test('Database can insert and retrieve a recipe', serial, async () => {
  const harness = await createDbHarness();

  try {
    const recipeId = insertRecipe(harness.db, {
      title: 'Tomato Bruschetta',
      description: 'Toasted bread with tomatoes and basil.',
      ingredients: ['bread', 'tomato', 'basil'],
      instructions: 'Toast bread, mix toppings, and spoon over each slice.',
    });
    const recipe = harness.db.prepare('SELECT * FROM recipes WHERE id = ?').get(recipeId);

    assert.ok(recipe);
    assert.equal(recipe.title, 'Tomato Bruschetta');
    assert.deepEqual(parseIngredients(recipe.ingredients), ['bread', 'tomato', 'basil']);
  } finally {
    harness.cleanup();
  }
});

test('Ingredient search works case-insensitively', serial, async () => {
  const harness = await createDbHarness();

  try {
    insertRecipe(harness.db, {
      title: 'Basil Pesto Pasta',
      description: 'Bright and herbaceous pasta.',
      ingredients: ['basil', 'garlic', 'pasta'],
      instructions: 'Blend pesto ingredients and toss with pasta.',
    });
    insertRecipe(harness.db, {
      title: 'Lentil Soup',
      description: 'Hearty lentil soup with vegetables.',
      ingredients: ['lentils', 'carrot', 'celery'],
      instructions: 'Simmer everything until tender.',
    });

    const recipes = harness.db
      .prepare("SELECT * FROM recipes WHERE lower(ingredients) LIKE '%' || lower(?) || '%' ORDER BY id")
      .all('BASIL');

    assert.deepEqual(
      recipes.map((recipe) => recipe.title),
      ['Basil Pesto Pasta'],
    );
  } finally {
    harness.cleanup();
  }
});
