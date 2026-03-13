const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message ?? 'Request failed.');
  }

  return data;
}

export function fetchRecipes(ingredient = '') {
  const query = ingredient ? `?ingredient=${encodeURIComponent(ingredient)}` : '';
  return request(`/recipes${query}`);
}

export function fetchRecipe(recipeId) {
  return request(`/recipes/${recipeId}`);
}

export function createRecipe(recipe) {
  return request('/recipes', {
    method: 'POST',
    body: JSON.stringify(recipe),
  });
}

export function updateRecipe(recipeId, recipe) {
  return request(`/recipes/${recipeId}`, {
    method: 'PUT',
    body: JSON.stringify(recipe),
  });
}

export function deleteRecipe(recipeId) {
  return request(`/recipes/${recipeId}`, {
    method: 'DELETE',
  });
}

export function fetchFavorites() {
  return request('/favorites');
}

export function addFavorite(recipeId) {
  return request('/favorites', {
    method: 'POST',
    body: JSON.stringify({ recipe_id: recipeId }),
  });
}

export function removeFavorite(favoriteId) {
  return request(`/favorites/${favoriteId}`, {
    method: 'DELETE',
  });
}
