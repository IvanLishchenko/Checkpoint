import Icon from './Icon.jsx';

export default function StatCard({ icon, label, value, detail, tint = 'lavender' }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon-${tint}`}><Icon name={icon} size={19} /></div>
      <div className="stat-content">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        <span className="stat-detail">{detail}</span>
      </div>
    </article>
  );
}
