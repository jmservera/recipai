import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildServerHarness,
  extractId,
  getRouteHandler,
  invokeHandler,
} from './_helpers.js';

const serial = { concurrency: false };

function buildRecipePayload(overrides = {}) {
  return {
    title: 'Pesto Pasta',
    description: 'Fresh basil pesto tossed with pasta.',
    ingredients: ['basil', 'garlic', 'parmesan', 'pasta'],
    instructions: 'Blend pesto ingredients, boil pasta, and toss to combine.',
    ...overrides,
  };
}

async function createFavoritesHarness() {
  const harness = await buildServerHarness();

  return {
    ...harness,
    createRecipe: getRouteHandler(harness.recipesRouter, 'post', '/'),
    listFavorites: getRouteHandler(harness.favoritesRouter, 'get', '/'),
    addFavorite: getRouteHandler(harness.favoritesRouter, 'post', '/'),
    removeFavorite: getRouteHandler(harness.favoritesRouter, 'delete', '/:id'),
  };
}

async function createRecipeFixture(harness, overrides = {}) {
  const res = await invokeHandler(harness.createRecipe, {
    body: buildRecipePayload(overrides),
  });

  assert.equal(res.statusCode, 201, 'Recipe fixture should create successfully.');
  return extractId(res.body);
}

async function addFavoriteFixture(harness, recipeId) {
  const res = await invokeHandler(harness.addFavorite, {
    body: { recipe_id: recipeId },
  });

  assert.equal(res.statusCode, 201, 'Favorite fixture should create successfully.');
  return extractId(res.body);
}

test('Add a recipe to favorites returns 201', serial, async () => {
  const harness = await createFavoritesHarness();

  try {
    const recipeId = await createRecipeFixture(harness);
    const res = await invokeHandler(harness.addFavorite, {
      body: { recipe_id: recipeId },
    });

    assert.equal(res.statusCode, 201);
    assert.ok(res.body);
    assert.equal(res.body.recipe_id, recipeId);
  } finally {
    harness.cleanup();
  }
});

test('Adding a duplicate favorite returns 409', serial, async () => {
  const harness = await createFavoritesHarness();

  try {
    const recipeId = await createRecipeFixture(harness);
    await addFavoriteFixture(harness, recipeId);

    const res = await invokeHandler(harness.addFavorite, {
      body: { recipe_id: recipeId },
    });

    assert.equal(res.statusCode, 409);
  } finally {
    harness.cleanup();
  }
});

test('List favorites returns 200 and includes recipe data', serial, async () => {
  const harness = await createFavoritesHarness();

  try {
    const recipeId = await createRecipeFixture(harness, { title: 'Pesto Pasta' });
    await addFavoriteFixture(harness, recipeId);

    const res = await invokeHandler(harness.listFavorites);

    assert.equal(res.statusCode, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].recipe.title, 'Pesto Pasta');
  } finally {
    harness.cleanup();
  }
});

test('Remove a favorite returns 200 or 204', serial, async () => {
  const harness = await createFavoritesHarness();

  try {
    const recipeId = await createRecipeFixture(harness);
    const favoriteId = await addFavoriteFixture(harness, recipeId);

    const removeRes = await invokeHandler(harness.removeFavorite, {
      params: { id: String(favoriteId) },
    });
    const listRes = await invokeHandler(harness.listFavorites);

    assert.ok([200, 204].includes(removeRes.statusCode));
    assert.deepEqual(listRes.body, []);
  } finally {
    harness.cleanup();
  }
});

test('Adding a favorite for a non-existent recipe returns 404', serial, async () => {
  const harness = await createFavoritesHarness();

  try {
    const res = await invokeHandler(harness.addFavorite, {
      body: { recipe_id: 999999 },
    });

    assert.equal(res.statusCode, 404);
  } finally {
    harness.cleanup();
  }
});
