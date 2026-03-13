import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchRecipes } from '../api.js';
import RecipeCard from '../components/RecipeCard.jsx';
import SearchBar from '../components/SearchBar.jsx';

function Home() {
  const [recipes, setRecipes] = useState([]);
  const [activeIngredient, setActiveIngredient] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRecipes() {
      try {
        setLoading(true);
        setError('');
        const data = await fetchRecipes(activeIngredient);
        setRecipes(data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadRecipes();
  }, [activeIngredient]);

  return (
    <section className="page-stack">
      <div className="hero">
        <div>
          <p className="eyebrow">Recipe sharing made simple</p>
          <h1>Discover, post, and save recipes your way.</h1>
          <p className="hero__copy">
            Browse community recipes, filter by ingredient, and keep your favorite dishes handy.
          </p>
        </div>
        <Link className="button" to="/recipes/new">
          Add a recipe
        </Link>
      </div>

      <SearchBar defaultValue={activeIngredient} onSearch={setActiveIngredient} />

      {error ? <p className="status-message status-message--error">{error}</p> : null}
      {loading ? <p className="status-message">Loading recipes...</p> : null}
      {!loading && !recipes.length ? (
        <div className="empty-state">
          <h2>No recipes found</h2>
          <p>
            {activeIngredient
              ? `No recipes include “${activeIngredient}” yet. Try another ingredient or add your own recipe.`
              : 'Be the first to share a recipe with the team.'}
          </p>
        </div>
      ) : null}

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </section>
  );
}

export default Home;
