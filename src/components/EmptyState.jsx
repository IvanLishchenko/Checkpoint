import Icon from './Icon.jsx';

export default function EmptyState({ title, detail, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Icon name="gamepad" size={25} /></div>
      <h3>{title}</h3>
      <p>{detail}</p>
      {action}
    </div>
  );
}
