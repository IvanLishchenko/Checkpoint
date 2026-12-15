import { useMemo } from 'react';
import GameCard from '../components/GameCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatHours, statusFor, STATUSES } from '../data/constants.js';

export default function StatsPage({ games, stats, onSelect }) {
  const sortedGenres = useMemo(() => Object.entries(stats?.genreCounts ?? {}).sort((first, second) => second[1] - first[1]), [stats]);
  const maxGenre = Math.max(1, ...sortedGenres.map(([, count]) => count));
  const completedGames = games.filter((game) => game.status === 'completed').slice(0, 3);

  return (
    <div className="page-content">
      <section className="stats-grid stats-grid-large">
        <StatCard icon="grid" label="Ігор загалом" value={stats?.total ?? '—'} detail="у твоїй бібліотеці" tint="lavender" />
        <StatCard icon="check" label="Пройдено" value={stats?.completed ?? '—'} detail="завершених пригод" tint="blue" />
        <StatCard icon="clock" label="Награно" value={stats ? formatHours(stats.hours) : '—'} detail="сумарний час" tint="mint" />
        <StatCard icon="star" label="Середня оцінка" value={stats?.averageRating ? `${stats.averageRating}/10` : '—'} detail="серед оцінених ігор" tint="peach" />
      </section>

      <div className="analytics-grid">
        <section className="analytics-card genre-chart-card">
          <SectionHeading title="Жанри у колекції" detail="Як розподіляються твої ігри" />
          {sortedGenres.length ? <div className="genre-bars">{sortedGenres.map(([genre, count], index) => (
            <div className="genre-bar-row" key={genre}>
              <div className="genre-bar-label"><span>{genre}</span><strong>{count}</strong></div>
              <div className="genre-bar-track"><span className={`genre-bar-fill genre-color-${index % 5}`} style={{ width: `${(count / maxGenre) * 100}%` }} /></div>
            </div>
          ))}</div> : <p className="chart-empty">Додай ігри, щоб побачити розподіл за жанрами.</p>}
        </section>

        <section className="analytics-card status-chart-card">
          <SectionHeading title="Статуси проходження" detail="Поточний стан бібліотеки" />
          <div className="status-summary">
            {STATUSES.map((status) => (
              <div className="status-summary-row" key={status.value}>
                <span className={`status-dot status-dot-${status.tone}`} />
                <span>{status.label}</span>
                <strong>{stats?.statusCounts?.[status.value] ?? 0}</strong>
              </div>
            ))}
          </div>
          <div className="status-total"><span>Усього в колекції</span><strong>{stats?.total ?? 0}</strong></div>
        </section>
      </div>

      <section className="content-section completed-section">
        <SectionHeading title="Завершені історії" detail="Ігри, які ти пройшов до кінця" />
        {completedGames.length ? <div className="game-grid overview-game-grid">{completedGames.map((game) => <GameCard key={game.id} game={game} onSelect={onSelect} />)}</div> : <div className="chart-empty completed-empty">Щойно завершиш першу гру, вона з’явиться тут.</div>}
      </section>
    </div>
  );
}
