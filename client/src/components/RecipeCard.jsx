import { Link } from 'react-router-dom';

function RecipeCard({ recipe, children }) {
  const previewIngredients = recipe.ingredients?.slice(0, 4) ?? [];

  return (
    <article className="recipe-card">
      <div className="recipe-card__header">
        <div>
          <h2>{recipe.title}</h2>
          <p>{recipe.description || 'A fresh recipe ready to share.'}</p>
        </div>
        <Link className="button button--ghost" to={`/recipes/${recipe.id}`}>
          View details
        </Link>
      </div>

      <div className="ingredient-list">
        {previewIngredients.map((ingredient, index) => (
          <span className="ingredient-chip" key={`${ingredient}-${index}`}>
            {ingredient}
          </span>
        ))}
        {recipe.ingredients?.length > previewIngredients.length ? (
          <span className="ingredient-chip ingredient-chip--muted">
            +{recipe.ingredients.length - previewIngredients.length} more
          </span>
        ) : null}
      </div>

      {children ? <div className="recipe-card__actions">{children}</div> : null}
    </article>
  );
}

export default RecipeCard;
