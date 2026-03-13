import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRecipe } from '../api.js';

const initialForm = {
  title: '',
  description: '',
  ingredients: '',
  instructions: '',
};

function AddRecipe() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function updateField(field) {
    return (event) => {
      setForm((currentForm) => ({
        ...currentForm,
        [field]: event.target.value,
      }));
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError('');
      const recipe = await createRecipe({
        title: form.title,
        description: form.description,
        ingredients: form.ingredients
          .split(/\n|,/)
          .map((ingredient) => ingredient.trim())
          .filter(Boolean),
        instructions: form.instructions,
      });

      setForm(initialForm);
      navigate(`/recipes/${recipe.id}`);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-stack page-stack--narrow">
      <div>
        <p className="eyebrow">Share a recipe</p>
        <h1>Add a new recipe</h1>
        <p>Use line breaks or commas to separate ingredients.</p>
      </div>

      <form className="recipe-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input required type="text" value={form.title} onChange={updateField('title')} />
        </label>

        <label>
          Description
          <textarea rows="3" value={form.description} onChange={updateField('description')} />
        </label>

        <label>
          Ingredients
          <textarea
            required
            rows="6"
            value={form.ingredients}
            onChange={updateField('ingredients')}
            placeholder="1 cup rice\n2 tomatoes\nFresh basil"
          />
        </label>

        <label>
          Instructions
          <textarea
            rows="8"
            value={form.instructions}
            onChange={updateField('instructions')}
            placeholder="1. Prep the ingredients.\n2. Cook everything together."
          />
        </label>

        {error ? <p className="status-message status-message--error">{error}</p> : null}

        <div className="form-actions">
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Publish recipe'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AddRecipe;
