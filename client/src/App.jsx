import { NavLink, Route, Routes } from 'react-router-dom';
import AddRecipe from './pages/AddRecipe.jsx';
import Favorites from './pages/Favorites.jsx';
import Home from './pages/Home.jsx';
import RecipeDetail from './pages/RecipeDetail.jsx';

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">RecipAI</p>
          <h1>Recipe sharing app</h1>
        </div>
        <nav className="app-nav">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/recipes/new">Add Recipe</NavLink>
          <NavLink to="/favorites">Favorites</NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recipes/new" element={<AddRecipe />} />
          <Route path="/recipes/:recipeId" element={<RecipeDetail />} />
          <Route path="/favorites" element={<Favorites />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
