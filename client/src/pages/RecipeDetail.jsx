import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addFavorite, fetchFavorites, fetchRecipe, removeFavorite } from '../api.js';

function RecipeDetail() {
  const { recipeId } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRecipe() {
      try {
        setLoading(true);
        setError('');
        const [recipeData, favoriteData] = await Promise.all([
          fetchRecipe(recipeId),
          fetchFavorites(),
        ]);
        setRecipe(recipeData);
        setFavorites(favoriteData);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadRecipe();
  }, [recipeId]);

  const favorite = useMemo(
    () => favorites.find((entry) => entry.recipe_id === Number(recipeId)),
    [favorites, recipeId],
  );

  async function handleFavoriteToggle() {
    if (!recipe) {
      return;
    }

    try {
      setSavingFavorite(true);
      setError('');

      if (favorite) {
        await removeFavorite(favorite.id);
        setFavorites((currentFavorites) =>
          currentFavorites.filter((entry) => entry.id !== favorite.id),
        );
      } else {
        const nextFavorite = await addFavorite(recipe.id);
        setFavorites((currentFavorites) => [...currentFavorites, nextFavorite]);
      }
    } catch (favoriteError) {
      setError(favoriteError.message);
    } finally {
      setSavingFavorite(false);
    }
  }

  if (loading) {
    return <p className="status-message">Loading recipe...</p>;
  }

  if (error) {
    return <p className="status-message status-message--error">{error}</p>;
  }

  if (!recipe) {
    return <p className="status-message">Recipe not found.</p>;
  }

  return (
    <section className="page-stack page-stack--narrow">
      <Link className="back-link" to="/">
        ← Back to recipes
      </Link>

      <article className="detail-card">
        <div className="detail-card__header">
          <div>
            <p className="eyebrow">Recipe detail</p>
            <h1>{recipe.title}</h1>
            <p>{recipe.description || 'No description provided yet.'}</p>
          </div>
          <button className="button" type="button" onClick={handleFavoriteToggle} disabled={savingFavorite}>
            {favorite ? 'Remove favorite' : 'Save to favorites'}
          </button>
        </div>

        <section>
          <h2>Ingredients</h2>
          <ul className="detail-list">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={`${ingredient}-${index}`}>{ingredient}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Instructions</h2>
          <div className="instructions-block">
            {recipe.instructions.trim() ? (
              recipe.instructions
                .split('\n')
                .filter(Boolean)
                .map((step, index) => <p key={`${step}-${index}`}>{step}</p>)
            ) : (
              <p>Add the cooking steps when you are ready.</p>
            )}
          </div>
        </section>
      </article>
    </section>
  );
}

export default RecipeDetail;
