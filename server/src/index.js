import cors from 'cors';
import express from 'express';
import favoritesRouter from './routes/favorites.js';
import recipesRouter from './routes/recipes.js';

const app = express();
const port = Number.parseInt(process.env.PORT, 10) || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/recipes', recipesRouter);
app.use('/api/favorites', favoritesRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Unexpected server error.' });
});

app.listen(port, () => {
  console.log(`Recipe API listening on http://localhost:${port}`);
});

export default app;
