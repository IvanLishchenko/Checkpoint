import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createGame, deleteGame, getGame, listGames, updateGame } from './storage.js';

const app = express();
const configuredPort = Number(process.env.PORT);
const port = Number.isInteger(configuredPort) && configuredPort >= 0 ? configuredPort : 3001;
const moduleDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = dirname(moduleDirectory);
const clientBuildDirectory = join(projectDirectory, 'dist');
const statuses = new Set(['backlog', 'playing', 'completed', 'abandoned']);
const colorNames = new Set(['violet', 'blue', 'orange', 'green', 'red', 'pink', 'teal', 'cyan']);

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

function validateGame(input, partial = false) {
  const errors = [];
  const fields = {};

  if (!partial || Object.hasOwn(input, 'title')) {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!title || title.length > 100) errors.push('Назва має містити від 1 до 100 символів.');
    else fields.title = title;
  }

  for (const [key, label, maximum] of [
    ['genre', 'Жанр', 50],
    ['platform', 'Платформа', 50],
    ['developer', 'Розробник', 80],
    ['description', 'Опис', 1000],
  ]) {
    if (!partial || Object.hasOwn(input, key)) {
      const value = typeof input[key] === 'string' ? input[key].trim() : '';
      if (key !== 'description' && (!partial || Object.hasOwn(input, key)) && !value) errors.push(`Поле «${label}» обов'язкове.`);
      else if (value.length > maximum) errors.push(`Поле «${label}» перевищує ${maximum} символів.`);
      else fields[key] = value;
    }
  }

  if (!partial || Object.hasOwn(input, 'releaseDate')) {
    const releaseDate = input.releaseDate === '' ? null : input.releaseDate;
    if (releaseDate !== null && (typeof releaseDate !== 'string' || Number.isNaN(Date.parse(releaseDate)))) {
      errors.push('Некоректна дата виходу.');
    } else fields.releaseDate = releaseDate;
  }

  if (!partial || Object.hasOwn(input, 'status')) {
    if (!statuses.has(input.status)) errors.push('Виберіть коректний статус проходження.');
    else fields.status = input.status;
  }

  if (!partial || Object.hasOwn(input, 'rating')) {
    const rating = input.rating === '' || input.rating === undefined ? null : input.rating;
    if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 10)) {
      errors.push('Оцінка має бути цілим числом від 1 до 10.');
    } else fields.rating = rating;
  }

  if (!partial || Object.hasOwn(input, 'hours')) {
    const hours = input.hours === '' || input.hours === undefined ? 0 : input.hours;
    if (!Number.isFinite(hours) || hours < 0 || hours > 10000) errors.push('Кількість годин має бути від 0 до 10000.');
    else fields.hours = Math.round(hours * 10) / 10;
  }

  if (!partial || Object.hasOwn(input, 'color')) {
    const color = colorNames.has(input.color) ? input.color : 'violet';
    fields.color = color;
  }

  if (!partial || Object.hasOwn(input, 'symbol')) {
    const symbol = typeof input.symbol === 'string' ? input.symbol.slice(0, 4) : '';
    fields.symbol = symbol || '✦';
  }

  return { fields, errors };
}

app.get('/api/health', (request, response) => response.json({ status: 'ok' }));

app.get('/api/games', async (request, response, next) => {
  try {
    const { q = '', status = '', genre = '', platform = '' } = request.query;
    const query = String(q).trim().toLocaleLowerCase('uk');
    const games = await listGames();
    const filteredGames = games.filter((game) => {
      const searchable = [game.title, game.genre, game.platform, game.developer].join(' ').toLocaleLowerCase('uk');
      return (!query || searchable.includes(query))
        && (!status || game.status === status)
        && (!genre || game.genre === genre)
        && (!platform || game.platform === platform);
    });
    response.json(filteredGames);
  } catch (error) {
    next(error);
  }
});

app.get('/api/games/:id', async (request, response, next) => {
  try {
    const game = await getGame(request.params.id);
    if (!game) return response.status(404).json({ error: 'Гру не знайдено.' });
    response.json(game);
  } catch (error) {
    next(error);
  }
});

app.post('/api/games', async (request, response, next) => {
  try {
    const { fields, errors } = validateGame(request.body);
    if (errors.length) return response.status(400).json({ error: errors[0], details: errors });
    const game = await createGame(fields);
    response.status(201).json(game);
  } catch (error) {
    next(error);
  }
});

app.patch('/api/games/:id', async (request, response, next) => {
  try {
    const { fields, errors } = validateGame(request.body, true);
    if (errors.length) return response.status(400).json({ error: errors[0], details: errors });
    const game = await updateGame(request.params.id, fields);
    if (!game) return response.status(404).json({ error: 'Гру не знайдено.' });
    response.json(game);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/games/:id', async (request, response, next) => {
  try {
    const deleted = await deleteGame(request.params.id);
    if (!deleted) return response.status(404).json({ error: 'Гру не знайдено.' });
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/stats', async (request, response, next) => {
  try {
    const games = await listGames();
    const ratedGames = games.filter((game) => typeof game.rating === 'number');
    const genreCounts = games.reduce((counts, game) => {
      counts[game.genre] = (counts[game.genre] ?? 0) + 1;
      return counts;
    }, {});
    response.json({
      total: games.length,
      completed: games.filter((game) => game.status === 'completed').length,
      playing: games.filter((game) => game.status === 'playing').length,
      hours: games.reduce((totalHours, game) => totalHours + game.hours, 0),
      averageRating: ratedGames.length
        ? Math.round((ratedGames.reduce((totalRating, game) => totalRating + game.rating, 0) / ratedGames.length) * 10) / 10
        : null,
      genreCounts,
      statusCounts: Object.fromEntries([...statuses].map((status) => [status, games.filter((game) => game.status === status).length])),
      recentlyUpdated: [...games].sort((first, second) => second.updatedAt.localeCompare(first.updatedAt)).slice(0, 4),
    });
  } catch (error) {
    next(error);
  }
});

if (existsSync(clientBuildDirectory)) {
  app.use(express.static(clientBuildDirectory));
  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api/')) return next();
    response.sendFile(join(clientBuildDirectory, 'index.html'));
  });
}

app.use((error, request, response, next) => {
  console.error(error);
  if (response.headersSent) return next(error);
  response.status(500).json({ error: 'Внутрішня помилка сервера.' });
});

export default app;

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  app.listen(port, '127.0.0.1', () => {
    console.log(`Checkpoint API працює на http://127.0.0.1:${port}`);
  });
}
