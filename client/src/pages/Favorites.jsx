import { useEffect, useState } from 'react';
import { fetchFavorites, removeFavorite } from '../api.js';
import RecipeCard from '../components/RecipeCard.jsx';

function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadFavorites() {
      try {
        setLoading(true);
        setError('');
        const data = await fetchFavorites();
        setFavorites(data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, []);

  async function handleRemoveFavorite(favoriteId) {
    try {
      setError('');
      await removeFavorite(favoriteId);
      setFavorites((currentFavorites) =>
        currentFavorites.filter((favorite) => favorite.id !== favoriteId),
      );
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  return (
    <section className="page-stack">
      <div>
        <p className="eyebrow">Saved recipes</p>
        <h1>Your favorites</h1>
        <p>Keep the dishes you love most close at hand.</p>
      </div>

      {error ? <p className="status-message status-message--error">{error}</p> : null}
      {loading ? <p className="status-message">Loading favorites...</p> : null}
      {!loading && !favorites.length ? (
        <div className="empty-state">
          <h2>No favorites yet</h2>
          <p>Save a recipe from its detail page to see it here.</p>
        </div>
      ) : null}

      <div className="recipe-grid">
        {favorites.map((favorite) => (
          <RecipeCard key={favorite.id} recipe={favorite.recipe}>
            <button
              className="button button--ghost"
              type="button"
              onClick={() => handleRemoveFavorite(favorite.id)}
            >
              Remove favorite
            </button>
          </RecipeCard>
        ))}
      </div>
    </section>
  );
}

export default Favorites;
