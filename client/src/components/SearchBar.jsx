import { useState } from 'react';

function SearchBar({ defaultValue = '', onSearch }) {
  const [value, setValue] = useState(defaultValue);

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(value.trim());
  }

  function handleClear() {
    setValue('');
    onSearch('');
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <label className="search-bar__label" htmlFor="ingredient-search">
        Search by ingredient
      </label>
      <div className="search-bar__controls">
        <input
          id="ingredient-search"
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Try garlic, tomato, basil..."
        />
        <button type="submit">Search</button>
        <button type="button" className="button button--ghost" onClick={handleClear}>
          Clear
        </button>
      </div>
    </form>
  );
}

export default SearchBar;
