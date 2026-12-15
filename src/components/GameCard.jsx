import Icon from './Icon.jsx';
import { formatHours, statusFor } from '../data/constants.js';

export default function GameCard({ game, onSelect }) {
  const status = statusFor(game.status);
  return (
    <button className="game-card" onClick={() => onSelect(game)} aria-label={`Відкрити ${game.title}`}>
      <div className={`game-cover cover-${game.color || 'violet'}`}>
        <span className="cover-grain" />
        <span className="cover-symbol">{game.symbol || '✦'}</span>
        <span className="cover-platform">{game.platform}</span>
        <span className={`status-pill status-${status.tone}`}>{status.shortLabel}</span>
        <span className="cover-title">{game.title}</span>
      </div>
      <div className="game-card-content">
        <div className="game-card-heading">
          <div>
            <h3>{game.title}</h3>
            <p>{game.genre} <span className="meta-separator">·</span> {game.platform}</p>
          </div>
          {game.rating ? <span className="game-rating"><Icon name="star" size={14} /> {game.rating}</span> : null}
        </div>
        <div className="game-card-footer">
          <span>{game.developer}</span>
          <span className="game-hours"><Icon name="clock" size={13} /> {formatHours(game.hours)}</span>
        </div>
      </div>
    </button>
  );
}
