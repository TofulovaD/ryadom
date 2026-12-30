const dayMs = 86_400_000;

export function dayNumber(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const timestamp = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return NaN;
  return timestamp / dayMs;
}

export function todayISO(date = new Date()) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function addDays(value, days) {
  return new Date((dayNumber(value) + days) * dayMs).toISOString().slice(0, 10);
}

export function formatDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }, locale = 'ru-RU') {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(dayNumber(value) * dayMs);
}

export function dueFromPeriod(date, cycleLength = 28) {
  return addDays(date, 280 + cycleLength - 28);
}

export function pregnancyAt(dueDate, date = todayISO()) {
  const remaining = dayNumber(dueDate) - dayNumber(date);
  const days = 280 - remaining;
  return {
    weeks: Math.floor(days / 7),
    days: days % 7,
    remaining,
    trimester: days < 98 ? 1 : days < 196 ? 2 : 3,
    progress: Math.max(0, Math.min(1, days / 280)),
  };
}

export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function calendarMonth(month) {
  const first = month + '-01';
  const offset = (new Date(dayNumber(first) * dayMs).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) => addDays(first, index - offset));
}

export function shiftMonth(month, direction) {
  const date = new Date(dayNumber(month + '-01') * dayMs);
  date.setUTCMonth(date.getUTCMonth() + direction);
  return date.toISOString().slice(0, 7);
}
