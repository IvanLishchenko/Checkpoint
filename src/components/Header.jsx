import Icon from './Icon.jsx';

const pageTitles = {
  overview: ['Твій простір', 'Понеділок, 15 грудня'],
  library: ['Ігрова бібліотека', 'Усі твої пригоди в одному місці'],
  stats: ['Твоя статистика', 'Твій ігровий рік у цифрах'],
};

export default function Header({ page, onAdd }) {
  const [title, subtitle] = pageTitles[page] ?? pageTitles.overview;
  const currentSubtitle = page === 'overview'
    ? new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
    : subtitle;
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">ОСОБИСТИЙ ІГРОВИЙ ЩОДЕННИК</p>
        <h1>{title}</h1>
        <p className="topbar-subtitle">{currentSubtitle}</p>
      </div>
      <div className="topbar-actions">
        <span className="date-chip"><span className="date-dot" /> Сезон пригод</span>
        <button className="btn btn-dark add-button" onClick={onAdd}>
          <Icon name="plus" size={18} /> <span>Додати гру</span>
        </button>
      </div>
    </header>
  );
}
