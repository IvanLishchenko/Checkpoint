import { useEffect, useRef } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import GameCard from '../components/GameCard.jsx';
import Icon from '../components/Icon.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { PLATFORMS, STATUSES } from '../data/constants.js';

export default function LibraryPage({ games, stats, filters, onFiltersChange, onSelect, onAdd }) {
  const searchInput = useRef(null);
  const genres = Object.keys(stats?.genreCounts ?? {}).sort((first, second) => first.localeCompare(second, 'uk'));
  const platforms = PLATFORMS;

  useEffect(() => {
    function focusSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  function changeFilter(event) {
    onFiltersChange((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function clearFilters() {
    onFiltersChange({ q: '', status: '', genre: '', platform: '' });
  }

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="page-content">
      <section className="library-intro">
        <div className="library-intro-icon"><Icon name="grid" size={20} /></div>
        <div><h2>Колекція пригод</h2><p>Усе, що ти пройшов, граєш або плануєш відкрити.</p></div>
        <span className="library-count"><strong>{games.length}</strong> {games.length === 1 ? 'гра' : 'ігор'}</span>
      </section>

      <section className="library-toolbar" aria-label="Пошук і фільтри">
        <label className="search-field">
          <Icon name="search" size={18} />
          <input ref={searchInput} className="form-control" type="search" name="q" value={filters.q} onChange={changeFilter} placeholder="Назва, жанр або розробник" aria-label="Пошук у бібліотеці" />
          <kbd>Ctrl K</kbd>
        </label>
        <div className="filter-control"><Icon name="sliders" size={16} /><span>Фільтри</span></div>
        <select className="form-select filter-select" name="status" value={filters.status} onChange={changeFilter} aria-label="Фільтр за статусом">
          <option value="">Усі статуси</option>
          {STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
        </select>
        <select className="form-select filter-select" name="genre" value={filters.genre} onChange={changeFilter} aria-label="Фільтр за жанром">
          <option value="">Усі жанри</option>
          {genres.map((genre) => <option key={genre}>{genre}</option>)}
        </select>
        <select className="form-select filter-select" name="platform" value={filters.platform} onChange={changeFilter} aria-label="Фільтр за платформою">
          <option value="">Усі платформи</option>
          {platforms.map((platform) => <option key={platform}>{platform}</option>)}
        </select>
      </section>

      <SectionHeading title={hasFilters ? 'Результати пошуку' : 'Усі ігри'} detail={hasFilters ? `Знайдено: ${games.length}` : 'Твоя добірка в одному місці'} action={hasFilters && <button className="clear-filters" onClick={clearFilters}>Очистити фільтри</button>} />

      {games.length ? <div className="game-grid library-game-grid">{games.map((game) => <GameCard key={game.id} game={game} onSelect={onSelect} />)}</div> : (
        <EmptyState title={hasFilters ? 'Нічого не знайдено' : 'Бібліотека ще порожня'} detail={hasFilters ? 'Спробуй змінити пошук або скинути фільтри.' : 'Додай першу гру, щоб почати збирати свою ігрову історію.'} action={hasFilters ? <button className="btn btn-light" onClick={clearFilters}>Скинути фільтри</button> : <button className="btn btn-dark" onClick={onAdd}><Icon name="plus" size={17} /> Додати першу гру</button>} />
      )}
    </div>
  );
}
