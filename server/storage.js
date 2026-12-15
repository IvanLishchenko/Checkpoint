import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const moduleDirectory = dirname(fileURLToPath(import.meta.url));
const dataFile = process.env.CHECKPOINT_DATA_FILE || join(moduleDirectory, 'data', 'games.json');
const dataDirectory = dirname(dataFile);
const seedFile = join(moduleDirectory, 'seed.json');
let writeQueue = Promise.resolve();

async function readGames() {
  await mkdir(dataDirectory, { recursive: true });
  try {
    return JSON.parse(await readFile(dataFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const initialGames = JSON.parse(await readFile(seedFile, 'utf8'));
    await writeFile(dataFile, JSON.stringify(initialGames, null, 2), 'utf8');
    return initialGames;
  }
}

async function updateGames(update) {
  const operation = writeQueue.then(async () => {
    const games = await readGames();
    const { nextGames, result } = update(games);
    const temporaryFile = join(dataDirectory, `${randomUUID()}.tmp`);
    await writeFile(temporaryFile, JSON.stringify(nextGames, null, 2), 'utf8');
    await rename(temporaryFile, dataFile);
    return result;
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

export async function listGames() {
  await writeQueue;
  return readGames();
}

export async function getGame(id) {
  const games = await listGames();
  return games.find((game) => game.id === id) ?? null;
}

export async function createGame(fields) {
  return updateGames((games) => {
    const game = {
      ...fields,
      id: randomUUID(),
      updatedAt: new Date().toISOString(),
    };
    return { nextGames: [game, ...games], result: game };
  });
}

export async function updateGame(id, fields) {
  return updateGames((games) => {
    const index = games.findIndex((game) => game.id === id);
    if (index === -1) return { nextGames: games, result: null };
    const updatedGame = {
      ...games[index],
      ...fields,
      id,
      updatedAt: new Date().toISOString(),
    };
    const nextGames = [...games];
    nextGames[index] = updatedGame;
    return { nextGames, result: updatedGame };
  });
}

export async function deleteGame(id) {
  return updateGames((games) => {
    const nextGames = games.filter((game) => game.id !== id);
    return { nextGames, result: nextGames.length !== games.length };
  });
}
