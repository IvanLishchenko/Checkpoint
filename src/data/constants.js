export const STATUSES = [
  { value: 'backlog', label: 'Хочу пройти', shortLabel: 'У планах', tone: 'lavender' },
  { value: 'playing', label: 'Граю', shortLabel: 'Граю', tone: 'mint' },
  { value: 'completed', label: 'Пройдено', shortLabel: 'Пройдено', tone: 'blue' },
  { value: 'abandoned', label: 'Покинуто', shortLabel: 'Покинуто', tone: 'rose' },
];

export const COLORS = ['violet', 'blue', 'orange', 'green', 'red', 'pink', 'teal', 'cyan'];

export const PLATFORMS = ['PC', 'PlayStation 5', 'PlayStation 4', 'Xbox Series X|S', 'Nintendo Switch', 'Інше'];

export function statusFor(value) {
  return STATUSES.find((status) => status.value === value) ?? STATUSES[0];
}

export function formatHours(hours) {
  const formatted = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 }).format(hours ?? 0);
  return `${formatted} год`;
}

export function formatDate(value) {
  if (!value) return 'Не вказано';
  return new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}
