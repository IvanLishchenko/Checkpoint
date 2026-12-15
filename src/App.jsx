import { useCallback, useEffect, useMemo, useState } from 'react';
import { getGames, getStats, removeGame, saveGame } from './api.js';
import GameDialog from './components/GameDialog.jsx';
import Header from './components/Header.jsx';
import Icon from './components/Icon.jsx';
import Sidebar from './components/Sidebar.jsx';
import LibraryPage from './pages/LibraryPage.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import StatsPage from './pages/StatsPage.jsx';

const initialFilters = { q: '', status: '', genre: '', platform: '' };

export default function App() {
  const [page, setPage] = useState('overview');
  const [filters, setFilters] = useState(initialFilters);
  const [games, setGames] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedGame, setSelectedGame] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const requestFilters = useMemo(() => page === 'library' ? filters : initialFilters, [filters, page]);

  const refresh = useCallback(async (activeFilters = initialFilters) => {
    setError('');
    try {
      const [nextGames, nextStats] = await Promise.all([getGames(activeFilters), getStats()]);
      setGames(nextGames);
      setStats(nextStats);
    } catch (refreshError) {
      setError(refreshError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => refresh(requestFilters), requestFilters.q ? 180 : 0);
    return () => window.clearTimeout(timeout);
  }, [requestFilters, refresh]);

  async function handleSave(game) {
    const saved = await saveGame(game);
    await refresh(filters);
    if (selectedGame?.id === saved.id) setSelectedGame(saved);
  }

  async function handleDelete(game) {
    if (!window.confirm(`Видалити «${game.title}» з бібліотеки?`)) return;
    try {
      await removeGame(game.id);
      setSelectedGame(undefined);
      await refresh(filters);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  const currentPage = page === 'library'
    ? <LibraryPage games={games} stats={stats} filters={filters} onFiltersChange={setFilters} onSelect={setSelectedGame} onAdd={() => setSelectedGame(null)} />
    : page === 'stats'
      ? <StatsPage games={games} stats={stats} onSelect={setSelectedGame} />
      : <OverviewPage games={games} stats={stats} onSelect={setSelectedGame} onNavigate={setPage} onAdd={() => setSelectedGame(null)} />;

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="main-panel">
        <Header page={page} onAdd={() => setSelectedGame(null)} />
        {error && <div className="app-alert" role="alert"><span>{error}</span><button onClick={() => refresh(filters)}>Спробувати ще раз</button></div>}
        {loading ? <div className="loading-state"><span className="loading-spinner" /> Завантажую твою бібліотеку…</div> : currentPage}
        <footer className="page-footer"><span>checkpoint<span className="brand-period">.</span> <span className="footer-year">© 2026</span></span><span>Зроблено для твоїх ігрових історій <span className="footer-heart">♥</span></span></footer>
      </main>
      {selectedGame !== undefined && <GameDialog key={selectedGame?.id ?? 'new-game'} game={selectedGame} onClose={() => setSelectedGame(undefined)} onSave={handleSave} onDelete={handleDelete} />}
      <button className="mobile-add-button" aria-label="Додати гру" onClick={() => setSelectedGame(null)}><Icon name="plus" size={21} /></button>
    </div>
  );
}
