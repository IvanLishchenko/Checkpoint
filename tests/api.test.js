import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

let server;
let baseUrl;
let temporaryDirectory;

before(async () => {
  temporaryDirectory = await mkdtemp(join(tmpdir(), 'checkpoint-test-'));
  process.env.CHECKPOINT_DATA_FILE = join(temporaryDirectory, 'games.json');
  const { default: app } = await import('../server/index.js');
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolveClose) => server.close(resolveClose));
  delete process.env.CHECKPOINT_DATA_FILE;
  if (temporaryDirectory) await rm(temporaryDirectory, { recursive: true, force: true });
});

test('ігрова бібліотека підтримує пошук, CRUD, фільтри та статистику', async () => {
  const initialResponse = await fetch(`${baseUrl}/api/games`);
  assert.equal(initialResponse.status, 200);
  const initialGames = await initialResponse.json();
  assert.equal(initialGames.length, 8);

  const searchResponse = await fetch(`${baseUrl}/api/games?q=elden`);
  assert.equal((await searchResponse.json()).length, 1);

  const filteredResponse = await fetch(`${baseUrl}/api/games?status=playing`);
  assert.equal((await filteredResponse.json()).length, 2);

  const invalidResponse = await fetch(`${baseUrl}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '', genre: 'RPG', platform: 'PC', developer: 'Studio', status: 'playing' }),
  });
  assert.equal(invalidResponse.status, 400);

  const createResponse = await fetch(`${baseUrl}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Test Adventure',
      genre: 'Пригоди',
      platform: 'PC',
      developer: 'Test Studio',
      releaseDate: null,
      description: 'Перевірка створення гри через API.',
      status: 'backlog',
      rating: null,
      hours: 0,
      color: 'violet',
      symbol: '✦',
    }),
  });
  assert.equal(createResponse.status, 201);
  const createdGame = await createResponse.json();

  const updateResponse = await fetch(`${baseUrl}/api/games/${createdGame.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed', rating: 9, hours: 3.5 }),
  });
  assert.equal(updateResponse.status, 200);
  const updatedGame = await updateResponse.json();
  assert.equal(updatedGame.status, 'completed');
  assert.equal(updatedGame.rating, 9);

  const statsResponse = await fetch(`${baseUrl}/api/stats`);
  const stats = await statsResponse.json();
  assert.equal(stats.total, 9);
  assert.equal(stats.completed, 4);

  const deleteResponse = await fetch(`${baseUrl}/api/games/${createdGame.id}`, { method: 'DELETE' });
  assert.equal(deleteResponse.status, 204);
  const missingResponse = await fetch(`${baseUrl}/api/games/${createdGame.id}`);
  assert.equal(missingResponse.status, 404);
});
