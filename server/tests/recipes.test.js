import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildServerHarness,
  extractId,
  getRouteHandler,
  invokeHandler,
  parseIngredients,
} from './_helpers.js';

const serial = { concurrency: false };

function buildRecipePayload(overrides = {}) {
  return {
    title: 'Garlic Noodles',
    description: 'A quick noodle dish with garlic and herbs.',
    ingredients: ['garlic', 'noodles', 'olive oil', 'parsley'],
    instructions: 'Boil noodles, saute garlic, then toss everything together.',
    ...overrides,
  };
}

async function createRecipeHarness() {
  const harness = await buildServerHarness();

  return {
    ...harness,
    createRecipe: getRouteHandler(harness.recipesRouter, 'post', '/'),
    listRecipes: getRouteHandler(harness.recipesRouter, 'get', '/'),
    getRecipe: getRouteHandler(harness.recipesRouter, 'get', '/:id'),
    updateRecipe: getRouteHandler(harness.recipesRouter, 'put', '/:id'),
    deleteRecipe: getRouteHandler(harness.recipesRouter, 'delete', '/:id'),
  };
}

async function createRecipeFixture(harness, overrides = {}) {
  const payload = buildRecipePayload(overrides);
  const res = await invokeHandler(harness.createRecipe, { body: payload });

  assert.equal(res.statusCode, 201, 'Recipe fixture should create successfully.');

  return {
    payload,
    recipe: res.body,
    recipeId: extractId(res.body),
  };
}

test('Create a recipe with valid data returns 201', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    const payload = buildRecipePayload();
    const res = await invokeHandler(harness.createRecipe, { body: payload });

    assert.equal(res.statusCode, 201);
    assert.ok(res.body);
    assert.equal(res.body.title, payload.title);
    assert.deepEqual(parseIngredients(res.body.ingredients), payload.ingredients);
  } finally {
    harness.cleanup();
  }
});

test('Create a recipe with missing required fields returns 400', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    const res = await invokeHandler(harness.createRecipe, {
      body: {
        description: 'Missing title and ingredients',
      },
    });

    assert.equal(res.statusCode, 400);
  } finally {
    harness.cleanup();
  }
});

test('Get all recipes returns 200 and an array', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    await createRecipeFixture(harness);
    const res = await invokeHandler(harness.listRecipes);

    assert.equal(res.statusCode, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 1);
  } finally {
    harness.cleanup();
  }
});

test('Get a single recipe returns 200 with correct data', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    const { payload, recipeId } = await createRecipeFixture(harness);
    const res = await invokeHandler(harness.getRecipe, {
      params: { id: String(recipeId) },
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.title, payload.title);
    assert.deepEqual(parseIngredients(res.body.ingredients), payload.ingredients);
  } finally {
    harness.cleanup();
  }
});

test('Get a non-existent recipe returns 404', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    const res = await invokeHandler(harness.getRecipe, {
      params: { id: '999999' },
    });

    assert.equal(res.statusCode, 404);
  } finally {
    harness.cleanup();
  }
});

test('Update a recipe returns 200 with updated data', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    const { recipeId } = await createRecipeFixture(harness);
    const updatedPayload = buildRecipePayload({
      title: 'Creamy Garlic Noodles',
      ingredients: ['garlic', 'cream', 'noodles'],
    });
    const res = await invokeHandler(harness.updateRecipe, {
      params: { id: String(recipeId) },
      body: updatedPayload,
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.title, updatedPayload.title);
    assert.deepEqual(parseIngredients(res.body.ingredients), updatedPayload.ingredients);
  } finally {
    harness.cleanup();
  }
});

test('Delete a recipe returns 200 or 204', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    const { recipeId } = await createRecipeFixture(harness);
    const deleteRes = await invokeHandler(harness.deleteRecipe, {
      params: { id: String(recipeId) },
    });
    const listRes = await invokeHandler(harness.listRecipes);

    assert.ok([200, 204].includes(deleteRes.statusCode));
    assert.deepEqual(listRes.body, []);
  } finally {
    harness.cleanup();
  }
});

test('Search recipes by ingredient returns matching recipes', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    await createRecipeFixture(harness, {
      title: 'Garlic Noodles',
      ingredients: ['garlic', 'noodles', 'parsley'],
    });
    await createRecipeFixture(harness, {
      title: 'Tomato Soup',
      ingredients: ['tomato', 'cream', 'basil'],
    });

    const res = await invokeHandler(harness.listRecipes, {
      query: { ingredient: 'garlic' },
    });

    assert.equal(res.statusCode, 200);
    assert.deepEqual(
      res.body.map((recipe) => recipe.title),
      ['Garlic Noodles'],
    );
  } finally {
    harness.cleanup();
  }
});

test('Search with a non-matching ingredient returns an empty array', serial, async () => {
  const harness = await createRecipeHarness();

  try {
    await createRecipeFixture(harness, {
      title: 'Tomato Soup',
      ingredients: ['tomato', 'cream', 'basil'],
    });

    const res = await invokeHandler(harness.listRecipes, {
      query: { ingredient: 'anchovy' },
    });

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, []);
  } finally {
    harness.cleanup();
  }
});
