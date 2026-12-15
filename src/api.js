async function request(path, options) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
  } catch {
    throw new Error('Не вдалося з’єднатися із сервером. Запустіть застосунок командою npm run dev.');
  }
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Сталася помилка під час обробки запиту.');
  return body;
}

export function getGames(filters = {}) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return request(`/api/games${query.size ? `?${query}` : ''}`);
}

export function getStats() {
  return request('/api/stats');
}

export function saveGame(game) {
  const isUpdate = Boolean(game.id);
  return request(isUpdate ? `/api/games/${game.id}` : '/api/games', {
    method: isUpdate ? 'PATCH' : 'POST',
    body: JSON.stringify(game),
  });
}

export function removeGame(id) {
  return request(`/api/games/${id}`, { method: 'DELETE' });
}
