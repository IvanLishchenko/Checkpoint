import GameCard from '../components/GameCard.jsx';
import Icon from '../components/Icon.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatHours } from '../data/constants.js';

export default function OverviewPage({ games, stats, onSelect, onNavigate, onAdd }) {
  const playingGames = games.filter((game) => game.status === 'playing').slice(0, 3);
  const recentGames = [...games].sort((first, second) => second.updatedAt.localeCompare(first.updatedAt)).slice(0, 3);

  return (
    <div className="page-content">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="welcome-kicker"><span /> ТВОЯ ІСТОРІЯ ПРОДОВЖУЄТЬСЯ</span>
          <h2>Ще один рівень.<br /><em>Ще одна історія.</em></h2>
          <p>Зберігай улюблені моменти, стеж за прогресом і завжди знай, у що грати далі.</p>
          <button className="btn btn-light welcome-button" onClick={() => onNavigate('library')}>Відкрити бібліотеку <Icon name="arrow" size={16} /></button>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✧</div>
          <div className="art-planet"><span>◒</span></div><div className="art-platform">LEVEL<br /><strong>UP</strong></div>
        </div>
        <span className="welcome-index">01 <span>/ 04</span></span>
      </section>

      <section className="stats-grid" aria-label="Коротка статистика">
        <StatCard icon="grid" label="У бібліотеці" value={stats?.total ?? '—'} detail="ігор у колекції" tint="lavender" />
        <StatCard icon="check" label="Пройдено" value={stats?.completed ?? '—'} detail="історій завершено" tint="blue" />
        <StatCard icon="clock" label="У грі" value={stats ? formatHours(stats.hours) : '—'} detail={`${stats?.playing ?? 0} активні проходження`} tint="mint" />
        <StatCard icon="star" label="Середня оцінка" value={stats?.averageRating ? `${stats.averageRating}/10` : '—'} detail="за твоїми враженнями" tint="peach" />
      </section>

      <section className="content-section">
        <SectionHeading title="Продовжити проходження" detail="Ігри, у які ти зараз граєш" action={<button className="text-action" onClick={() => onNavigate('library')}>Уся бібліотека <Icon name="arrow" size={15} /></button>} />
        {playingGames.length ? <div className="game-grid overview-game-grid">{playingGames.map((game) => <GameCard key={game.id} game={game} onSelect={onSelect} />)}</div> : (
          <div className="inline-empty"><span>🎮</span><div><strong>Час почати нову пригоду</strong><p>Додай гру зі статусом «Граю», і вона з’явиться тут.</p></div><button className="btn btn-dark" onClick={onAdd}>Додати гру</button></div>
        )}
      </section>

      <section className="content-section recent-section">
        <SectionHeading title="Нещодавно у бібліотеці" detail="Твої останні ігрові записи" action={<button className="text-action" onClick={() => onNavigate('library')}>Переглянути всі <Icon name="arrow" size={15} /></button>} />
        <div className="game-grid overview-game-grid">{recentGames.map((game) => <GameCard key={game.id} game={game} onSelect={onSelect} />)}</div>
      </section>
    </div>
  );
}
