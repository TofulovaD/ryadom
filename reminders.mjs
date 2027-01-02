import { getLanguage, t } from './i18n.mjs';
import { dayNumber } from './core.mjs';

const offsets = [
  [10080, 'За неделю', '1 week before', 'За тиждень'],
  [2880, 'За 2 дня', '2 days before', 'За 2 дні'],
  [1440, 'За день', '1 day before', 'За день'],
  [180, 'За 3 часа', '3 hours before', 'За 3 години'],
  [60, 'За час', '1 hour before', 'За годину'],
  [15, 'За 15 минут', '15 minutes before', 'За 15 хвилин'],
  [0, 'В момент события', 'At start', 'У момент події'],
];

export function validReminders(values) {
  return values === undefined || (Array.isArray(values) && values.length <= offsets.length &&
    values.every(value => offsets.some(([minutes]) => minutes === value)));
}

export function reminderFields(selected = []) {
  const index = {ru:1, en:2, uk:3}[getLanguage()];
  return `<fieldset class="reminders"><legend>${t('Напоминания')}</legend>
    ${offsets.map(option => `<label><input type="checkbox" name="reminders" value="${option[0]}" ${selected.includes(option[0]) ? 'checked' : ''}><span>${option[index]}</span></label>`).join('')}
    <p class="muted">${t('Без времени — в 09:00.')} <a href="#settings">${t('Настройки уведомлений')}</a></p>
  </fieldset>`;
}

export function readReminders(form) {
  return new FormData(form).getAll('reminders').map(Number);
}

function calendarText(value) {
  return String(value).replace(/([\\;,])/g, '\\$1').replace(/\r\n|\r|\n/g, '\\n');
}

function fold(line) {
  const encoder = new TextEncoder();
  let bytes = 0;
  let result = '';
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += char;
    bytes += size;
  }
  return result;
}

export function calendarFile({id, title, date, time, notes, reminders = []}) {
  const clock = time || '09:00';
  if (!Number.isFinite(dayNumber(date)) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock) || !validReminders(reminders)) {
    throw new Error('Invalid event');
  }
  const stamp = new Date().toISOString().replace(/[-:]/g,'').slice(0,15) + 'Z';
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ryadom//Journal//EN','BEGIN:VEVENT',
    'UID:' + calendarText(id) + '@ryadom', 'DTSTAMP:' + stamp,
    'DTSTART:' + date.replaceAll('-','') + 'T' + clock.replace(':','') + '00',
    'DURATION:PT30M', 'SUMMARY:' + calendarText(title)];
  if (notes) lines.push('DESCRIPTION:' + calendarText(notes));
  for (const minutes of new Set(reminders)) {
    const trigger = minutes % 1440 === 0 && minutes ? '-P' + minutes/1440 + 'D' : (minutes ? '-' : '') + 'PT' + minutes + 'M';
    lines.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:' + trigger,'DESCRIPTION:' + calendarText(title),'END:VALARM');
  }
  return [...lines,'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
}

export function downloadReminder(entry) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([calendarFile(entry)], {type:'text/calendar;charset=utf-8'}));
  link.download = 'ryadom-' + entry.date + '.ics';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

export function reminderTime(start, minutes) {
  if (minutes % 1440) return start - minutes * 60000;
  const local = new Date(start);
  return local.setDate(local.getDate() - minutes / 1440);
}

export function dueAlerts(entries, now = Date.now()) {
  const alerts = [];
  for (const entry of entries) {
    if (!entry.date || entry.done || !entry.reminders?.length) continue;
    const time = entry.time || '09:00';
    const start = new Date(entry.date + 'T' + time).getTime();
    const due = entry.reminders.filter(minutes => reminderTime(start,minutes) <= now);
    if (!due.length || now >= start + 60000) continue;
    const key = [entry.id, entry.date, time, Math.min(...due)].join('/');
    alerts.push({key, text:entry.title + ' · ' + entry.date + ' ' + time});
  }
  return alerts;
}
