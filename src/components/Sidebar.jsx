import Icon from './Icon.jsx';

const navigation = [
  { id: 'overview', label: 'Огляд', icon: 'home' },
  { id: 'library', label: 'Моя бібліотека', icon: 'grid' },
  { id: 'stats', label: 'Статистика', icon: 'chart' },
];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#overview" onClick={(event) => { event.preventDefault(); onNavigate('overview'); }}>
        <span className="brand-mark"><Icon name="gamepad" size={21} /></span>
        <span>checkpoint<span className="brand-period">.</span></span>
      </a>

      <div className="sidebar-label">МЕНЮ</div>
      <nav className="side-nav" aria-label="Основна навігація">
        {navigation.map((item) => (
          <button key={item.id} className={`side-link ${page === item.id ? 'active' : ''}`} onClick={() => onNavigate(item.id)}>
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
            {page === item.id && <span className="side-active-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-note-mark">✦</div>
        <p>Кожна пригода варта того, щоб її запам’ятати.</p>
        <span>Твій ігровий щоденник</span>
      </div>
    </aside>
  );
}
