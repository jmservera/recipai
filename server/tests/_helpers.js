import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..');
const sourceRoot = path.join(serverRoot, 'src');
const tempRootBase = path.join(serverRoot, '.tmp-tests');

function ensureTempRootBase() {
  fs.mkdirSync(tempRootBase, { recursive: true });
}

export function createIsolatedServerCopy() {
  ensureTempRootBase();

  const tempRoot = fs.mkdtempSync(path.join(tempRootBase, 'case-'));
  fs.cpSync(sourceRoot, path.join(tempRoot, 'src'), { recursive: true });

  return {
    tempRoot,
    cleanup() {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    },
  };
}

export async function importFromCopy(tempRoot, relativePath) {
  const fullPath = path.join(tempRoot, relativePath);
  return import(pathToFileURL(fullPath).href);
}

export async function buildServerHarness() {
  const copy = createIsolatedServerCopy();
  let db;

  try {
    const dbModule = await importFromCopy(copy.tempRoot, 'src/db.js');
    const recipesModule = await importFromCopy(copy.tempRoot, 'src/routes/recipes.js');
    const favoritesModule = await importFromCopy(copy.tempRoot, 'src/routes/favorites.js');
    db = dbModule.default;

    return {
      db,
      recipesRouter: recipesModule.default,
      favoritesRouter: favoritesModule.default,
      mapRecipe: dbModule.mapRecipe,
      serializeIngredients: dbModule.serializeIngredients,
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

export function getRouteHandler(router, method, routePath) {
  const normalizedMethod = method.toLowerCase();
  const layer = router.stack.find(
    (candidate) => candidate.route?.path === routePath && candidate.route.methods?.[normalizedMethod],
  );

  if (!layer) {
    throw new Error(`Route handler not found for ${method.toUpperCase()} ${routePath}`);
  }

  return layer.route.stack.at(-1).handle;
}

function createMockResponse() {
  let statusCode = 200;
  let body;
  let ended = false;

  return {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      ended = true;
      return this;
    },
    send(payload) {
      body = payload;
      ended = true;
      return this;
    },
    end(payload) {
      if (arguments.length > 0) {
        body = payload;
      }
      ended = true;
      return this;
    },
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    get ended() {
      return ended;
    },
  };
}

export async function invokeHandler(handler, { params = {}, query = {}, body = {}, headers = {} } = {}) {
  const req = {
    params,
    query,
    body,
    headers,
  };
  const res = createMockResponse();
  let nextError = null;

  const next = (error) => {
    if (error) {
      nextError = error;
    }
  };

  const result = handler(req, res, next);
  if (result && typeof result.then === 'function') {
    await result;
  }

  if (nextError) {
    throw nextError;
  }

  if (!res.ended && result !== undefined) {
    res.send(result);
  }

  return res;
}

export function extractId(record) {
  if (!record || typeof record !== 'object') {
    return undefined;
  }

  return record.id ?? record.favorite_id ?? record.recipe_id;
}

export function parseIngredients(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}
