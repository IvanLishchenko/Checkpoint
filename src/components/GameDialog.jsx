import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { COLORS, PLATFORMS, STATUSES, formatDate, formatHours, statusFor } from '../data/constants.js';

const emptyGame = {
  title: '', genre: '', platform: 'PC', developer: '', releaseDate: '', description: '',
  status: 'backlog', rating: '', hours: 0, color: 'violet', symbol: '✦',
};

export default function GameDialog({ game, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(game ? { ...game, rating: game.rating ?? '' } : emptyGame);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({
        ...form,
        rating: form.rating === '' ? null : Number(form.rating),
        hours: Number(form.hours) || 0,
      });
      onClose();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  const currentStatus = statusFor(form.status);

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="game-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">{game ? 'ТВОЯ ІГРОВА КАРТКА' : 'НОВА ПРИГОДА'}</p>
            <h2 id="dialog-title">{game ? 'Деталі гри' : 'Додати гру'}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Закрити"><Icon name="close" /></button>
        </div>

        <form onSubmit={submit}>
          <div className="dialog-form-scroll">
            <div className="cover-picker-row">
              <div className={`dialog-cover cover-${form.color}`}><span>{form.symbol || '✦'}</span></div>
              <div>
                <span className="field-caption">Колір обкладинки</span>
                <div className="color-options" role="group" aria-label="Колір обкладинки">
                  {COLORS.map((color) => (
                    <button key={color} type="button" className={`color-swatch swatch-${color} ${form.color === color ? 'selected' : ''}`} onClick={() => setForm((current) => ({ ...current, color }))} aria-label={`Колір ${color}`} aria-pressed={form.color === color} />
                  ))}
                </div>
              </div>
            </div>

            <div className="form-grid">
              <label className="field-group field-wide">
                <span>Назва гри <b>*</b></span>
                <input className="form-control" name="title" value={form.title} onChange={change} maxLength="100" required placeholder="Наприклад, Hades II" />
              </label>
              <label className="field-group">
                <span>Жанр <b>*</b></span>
                <input className="form-control" name="genre" value={form.genre} onChange={change} maxLength="50" required placeholder="RPG, пригоди…" />
              </label>
              <label className="field-group">
                <span>Платформа <b>*</b></span>
                <select className="form-select" name="platform" value={form.platform} onChange={change}>
                  {PLATFORMS.map((platform) => <option key={platform}>{platform}</option>)}
                </select>
              </label>
              <label className="field-group">
                <span>Розробник <b>*</b></span>
                <input className="form-control" name="developer" value={form.developer} onChange={change} maxLength="80" required placeholder="Студія або видавець" />
              </label>
              <label className="field-group">
                <span>Дата виходу</span>
                <input className="form-control" type="date" name="releaseDate" value={form.releaseDate || ''} onChange={change} />
              </label>
              <label className="field-group">
                <span>Статус проходження</span>
                <select className="form-select" name="status" value={form.status} onChange={change}>
                  {STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                </select>
              </label>
              <label className="field-group">
                <span>Особиста оцінка</span>
                <select className="form-select" name="rating" value={form.rating} onChange={change}>
                  <option value="">Ще не оцінено</option>
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((rating) => <option key={rating} value={rating}>{rating} / 10</option>)}
                </select>
              </label>
              <label className="field-group">
                <span>Награно годин</span>
                <input className="form-control" type="number" name="hours" min="0" max="10000" step="0.5" value={form.hours} onChange={change} />
              </label>
              <label className="field-group field-wide">
                <span>Короткий опис</span>
                <textarea className="form-control" name="description" value={form.description || ''} onChange={change} maxLength="1000" rows="3" placeholder="Що варто пам’ятати про цю гру?" />
              </label>
            </div>

            {game && <div className="details-summary"><span className={`status-dot status-dot-${currentStatus.tone}`} /> {currentStatus.label} <span>·</span> {formatHours(form.hours)} <span>·</span> {formatDate(form.releaseDate)}</div>}
            {error && <div className="form-error" role="alert">{error}</div>}
          </div>

          <div className="dialog-footer">
            {game ? <button type="button" className="btn btn-outline-danger delete-button" onClick={() => onDelete(game)}><Icon name="trash" size={16} /> Видалити</button> : <span className="required-note"><b>*</b> Обов’язкові поля</span>}
            <div className="dialog-actions">
              <button type="button" className="btn btn-light" onClick={onClose}>Скасувати</button>
              <button type="submit" className="btn btn-dark save-button" disabled={saving}><Icon name="check" size={16} /> {saving ? 'Зберігаю…' : game ? 'Зберегти зміни' : 'Додати до бібліотеки'}</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
