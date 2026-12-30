import { dayNumber, todayISO, addDays, formatDate, dueFromPeriod, pregnancyAt, escapeHTML as esc, calendarMonth, shiftMonth } from './core.mjs';
import { renderFeature, bindFeature, createFeatureState } from './features.js';
import { weekNotes, guideSource } from './weeks.mjs';

const storageKey = 'ryadom-v1';
const nav = [['home', 'Сегодня', 'home'], ['calendar', 'Календарь', 'calendar'], ['diary', 'Дневник', 'book'], ['tools', 'Инструменты', 'grid']];
const tools = [['kicks', 'Шевеления', 'Записать движения малыша', 'heart'], ['contractions', 'Схватки', 'Длительность и интервалы', 'clock'], ['checklist', 'Список дел', 'Подготовка к рождению', 'check']];
const iconPaths = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h.01m4 0h.01m4 0h.01"/>',
  book: '<path d="M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm1 12h13M8 8h7m-7 4h5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  heart: '<path d="M20.7 5.9a5 5 0 0 0-7.1 0L12 7.5l-1.6-1.6a5 5 0 0 0-7.1 7.1L12 21l8.7-8a5 5 0 0 0 0-7.1Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  next: '<path d="m10 6 6 6-6 6"/>',
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + iconPaths[name] + '</svg>';
const baseState = () => ({ profile: null, appointments: [], ...createFeatureState() });
const main = document.querySelector('#content');
const status = document.querySelector('#status');
let state = baseState();
let startupMessage = '';
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) state = { ...state, ...JSON.parse(saved) };
} catch {
  startupMessage = 'Не удалось прочитать данные на устройстве.';
}
let selectedDate = todayISO();
let month = selectedDate.slice(0, 7);
let week = null;
let editAppointmentId = null;
let statusTimer;
let featureCleanup;

function message(text) {
  status.hidden = false;
  status.textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.hidden = true; }, 5500);
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    message('Не удалось сохранить данные. Сделайте резервную копию в настройках.');
    return false;
  }
}

function currentTab() {
  const tab = location.hash.slice(1);
  return [...nav.map(([key]) => key), ...tools.map(([key]) => key), 'settings', 'weeks'].includes(tab) ? tab : 'home';
}

function pageTitle(title, copy = '') {
  return '<header class="page-title"><h1>' + title + '</h1>' + (copy ? '<p>' + copy + '</p>' : '') + '</header>';
}

function toolCard(tab, title, copy, symbol) {
  return '<a class="tool-card ' + tab + '" href="#' + tab + '"><span class="tool-icon">' + icon(symbol) + '</span><strong>' + title + '</strong><span>' + copy + '</span>' + icon('arrow') + '</a>';
}

function home() {
  const today = todayISO();
  const profile = state.profile;
  const term = profile && pregnancyAt(profile.dueDate, today);
  const upcoming = state.appointments.filter(item => item.date >= today).sort(appointmentOrder)[0];
  const greeting = profile?.name ? 'Привет, ' + esc(profile.name) + '!' : 'Ваше пространство ожидания';
  const detail = term
    ? '<div class="hero-term"><strong>' + term.weeks + '</strong> нед. <strong>' + term.days + '</strong> дн.</div><div class="progress" role="progressbar" aria-label="Срок до ПДР" aria-valuenow="' + Math.round(term.progress * 100) + '"><i style="width:' + term.progress * 100 + '%"></i></div><p>' + (term.remaining > 0 ? 'До ПДР · ' + term.remaining + ' дн.' : term.remaining === 0 ? 'ПДР сегодня' : 'После ПДР · ' + Math.abs(term.remaining) + ' дн.') + '</p><a class="button" href="#weeks">По неделям ' + icon('arrow') + '</a>'
    : '<h2>Маленькие шаги<br>к большой встрече</h2><p>Укажите предполагаемую дату родов или дату последних месячных, чтобы видеть свой срок.</p><a class="button" href="#settings">Указать срок ' + icon('arrow') + '</a>';
  return pageTitle(greeting, term ? term.trimester + '-й триместр · ПДР ' + formatDate(profile.dueDate, { day: 'numeric', month: 'long' }) : 'Календарь, заметки и подготовка к рождению.') +
    '<section class="hero"><div class="hero-copy">' + detail + '</div><img src="./hero.webp" alt="" width="420" height="490" fetchpriority="high"></section>' +
    '<div class="section-head"><h2>Быстрые действия</h2></div><div class="tool-grid">' +
    toolCard('diary', 'Запись в дневник', 'Самочувствие и заметки', 'book') +
    toolCard(...tools[0]) + toolCard(...tools[1]) + '</div>' +
    '<div class="section-head"><h2>Ближайшая запись</h2><a href="#calendar">В календарь ' + icon('arrow') + '</a></div>' +
    '<section class="panel upcoming"><span class="tool-icon">' + icon('calendar') + '</span><div>' +
    (upcoming ? '<strong>' + esc(upcoming.title) + '</strong><p>' + formatDate(upcoming.date, { day: 'numeric', month: 'long' }) + (upcoming.time ? ' · ' + esc(upcoming.time) : '') + '</p>' : '<strong>Записей пока нет</strong><p>Добавьте приём, обследование или другое событие.</p>') + '</div></section>';
}

function appointmentOrder(first, second) {
  return (first.date + first.time).localeCompare(second.date + second.time);
}

function calendar() {
  const editing = state.appointments.find(item => item.id === editAppointmentId);
  const appointments = state.appointments.filter(item => item.date === selectedDate).sort(appointmentOrder);
  const datesWithEvents = new Set(state.appointments.map(item => item.date));
  const today = todayISO();
  const grid = calendarMonth(month).map(date => {
    const marked = datesWithEvents.has(date) || state.profile?.dueDate === date;
    return '<button type="button" class="day' + (date.startsWith(month) ? '' : ' outside') + (date === today ? ' current' : '') + '" data-date="' + date + '" aria-pressed="' + (date === selectedDate) + '" aria-label="' + formatDate(date) + (marked ? ', есть событие' : '') + '">' + Number(date.slice(-2)) + (marked ? '<i></i>' : '') + '</button>';
  }).join('');
  const events = appointments.map(item => '<li class="event"><div><strong>' + esc(item.title) + '</strong>' + (item.time ? '<span>' + esc(item.time) + '</span>' : '') + (item.notes ? '<p>' + esc(item.notes) + '</p>' : '') + '</div><button class="text-btn" type="button" data-edit="' + esc(item.id) + '">Изменить</button></li>').join('');
  return pageTitle('Календарь', 'Приёмы, обследования и личные планы.') +
    '<div class="calendar-layout"><section class="panel calendar"><div class="calendar-head"><button type="button" class="icon-button" data-month="-1" aria-label="Предыдущий месяц">' + icon('back') + '</button><h2>' + formatDate(month + '-01', { month: 'long', year: 'numeric' }) + '</h2><button type="button" class="icon-button" data-month="1" aria-label="Следующий месяц">' + icon('next') + '</button></div><div class="calendar-grid">' + ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => '<span>' + day + '</span>').join('') + grid + '</div><button type="button" class="text-btn" id="go-today">К сегодняшнему дню</button></section>' +
    '<section class="panel event-panel"><h2>' + formatDate(selectedDate, { day: 'numeric', month: 'long' }) + '</h2>' +
    (state.profile?.dueDate === selectedDate ? '<p class="tag">Предполагаемая дата родов</p>' : '') +
    (events ? '<ul class="event-list">' + events + '</ul>' : '<p class="muted">На этот день записей нет.</p>') +
    '<form id="appointment" class="form"><h3>' + (editing ? 'Изменить запись' : 'Добавить событие') + '</h3><label>Название<input name="title" placeholder="Например, приём у врача" required maxlength="100" value="' + esc(editing?.title || '') + '"></label><label>Время<input name="time" type="time" value="' + esc(editing?.time || '') + '"></label><label>Заметка<textarea name="notes" rows="2" maxlength="2000">' + esc(editing?.notes || '') + '</textarea></label><div class="form-actions"><button class="button">Сохранить</button>' +
    (editing ? '<button class="text-btn" id="cancel-event" type="button">Отмена</button><button class="text-btn danger" id="delete-event" type="button">Удалить</button>' : '') + '</div></form></section></div>';
}

function weeks() {
  const term = state.profile && pregnancyAt(state.profile.dueDate);
  const current = term ? Math.min(42, Math.max(0, term.weeks)) : null;
  const number = week ?? current ?? 0;
  const note = weekNotes[number];
  return pageTitle('По неделям', 'Идеи для заметок и вопросы для подготовки.') +
    '<section class="panel week"><div class="calendar-head"><button class="icon-button" type="button" data-week="' + (number - 1) + '" aria-label="Предыдущая неделя"' + (number === 0 ? ' disabled' : '') + '>' + icon('back') + '</button><label class="sr-only" for="week-select">Выбрать неделю</label><select id="week-select">' +
    weekNotes.map((_, n) => '<option value="' + n + '"' + (n === number ? ' selected' : '') + '>' + n + ' полн. нед.' + (n === current ? ' · сейчас' : '') + '</option>').join('') +
    '</select><button class="icon-button" type="button" data-week="' + (number + 1) + '" aria-label="Следующая неделя"' + (number === 42 ? ' disabled' : '') + '>' + icon('next') + '</button></div><h2>' + note[0] + '</h2><p>' + note[1] + '</p><a class="button" href="#diary">Открыть дневник ' + icon('arrow') + '</a></section><a class="source" href="' + guideSource + '" target="_blank" rel="noopener noreferrer">Развитие беременности по неделям · NHS ↗</a>';
}

function settings() {
  const profile = state.profile;
  const method = profile?.method || 'due';
  return pageTitle('Настройки', 'Срок беременности и ваши данные.') +
    '<div class="settings-grid"><section class="panel"><h2>Моя беременность</h2><form id="profile" class="form"><label>Как к вам обращаться<input name="name" maxlength="40" autocomplete="given-name" placeholder="Имя, по желанию" value="' + esc(profile?.name || '') + '"></label><label>Способ расчёта<select name="method"><option value="due">ПДР определил врач</option><option value="period"' + (method === 'period' ? ' selected' : '') + '>По последним месячным</option></select></label><label id="profile-date"><span>' + (method === 'due' ? 'Предполагаемая дата родов' : 'Первый день последних месячных') + '</span><input type="date" name="date" required value="' + esc(profile?.date || '') + '"></label><label id="cycle"' + (method === 'due' ? ' hidden' : '') + '>Длина цикла в днях<input type="number" inputmode="numeric" name="cycle" min="20" max="45" value="' + (profile?.cycle || 28) + '"></label><p class="muted">Если врач уже определил ПДР, укажите её. <a href="https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/" target="_blank" rel="noopener noreferrer">Как рассчитывается ПДР ↗</a></p><button class="button">Сохранить срок</button></form></section>' +
    '<section class="panel"><h2>Данные на устройстве</h2><p>Записи хранятся в этом приложении. Сохраните копию для переноса или восстановления.</p><div class="settings-actions"><button class="button secondary" id="export" type="button">Скачать копию</button><button class="button secondary" id="import" type="button">Загрузить копию</button><input id="backup-file" type="file" accept=".json,application/json" hidden><button class="text-btn" id="install-settings" type="button">Добавить на iPhone</button><button class="text-btn danger" id="reset" type="button">Удалить все данные</button></div></section></div>';
}

function bindCalendar() {
  const changeDate = date => {
    selectedDate = date;
    month = date.slice(0, 7);
    editAppointmentId = null;
    render();
  };
  main.querySelectorAll('[data-month]').forEach(button => button.onclick = () => {
    month = shiftMonth(month, Number(button.dataset.month));
    changeDate(month + '-01');
  });
  main.querySelectorAll('[data-date]').forEach(button => button.onclick = () => {
    const date = button.dataset.date;
    changeDate(date);
    main.querySelector('[data-date="' + date + '"]')?.focus();
  });
  main.querySelector('#go-today').onclick = () => changeDate(todayISO());
  main.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => {
    editAppointmentId = button.dataset.edit;
    render();
    main.querySelector('[name="title"]').focus();
  });
  const form = main.querySelector('#appointment');
  form.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(form);
    const title = values.get('title').trim();
    if (!title) return message('Введите название события.');
    const entry = { id: editAppointmentId || crypto.randomUUID(), date: selectedDate, title, time: values.get('time'), notes: values.get('notes').trim() };
    const index = state.appointments.findIndex(item => item.id === editAppointmentId);
    if (index >= 0) state.appointments[index] = entry;
    else state.appointments.push(entry);
    editAppointmentId = null;
    if (save()) message('Событие сохранено.');
    render();
  };
  if (editAppointmentId) {
    main.querySelector('#cancel-event').onclick = () => { editAppointmentId = null; render(); };
    main.querySelector('#delete-event').onclick = () => {
      if (!confirm('Удалить событие?')) return;
      state.appointments = state.appointments.filter(item => item.id !== editAppointmentId);
      editAppointmentId = null;
      if (save()) message('Событие удалено.');
      render();
    };
  }
}

function bindSettings() {
  const form = main.querySelector('#profile');
  const dateInput = form.elements.date;
  const methodInput = form.elements.method;
  methodInput.onchange = () => {
    const period = methodInput.value === 'period';
    document.querySelector('#profile-date span').textContent = period ? 'Первый день последних месячных' : 'Предполагаемая дата родов';
    document.querySelector('#cycle').hidden = !period;
    dateInput.value = state.profile?.method === methodInput.value ? state.profile.date : '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const date = dateInput.value;
    const method = methodInput.value;
    const cycle = method === 'period' ? Number(form.elements.cycle.value) : 28;
    const today = todayISO();
    if (!Number.isFinite(dayNumber(date))) return message('Введите дату.');
    if (method === 'period' && (cycle < 20 || cycle > 45 || !Number.isInteger(cycle))) return message('Укажите длину цикла от 20 до 45 дней.');
    const dueDate = method === 'period' ? dueFromPeriod(date, cycle) : date;
    if (date < '1900-01-01' || dueDate > addDays(today, 280) || (method === 'period' && date > today)) {
      return message('Проверьте указанную дату.');
    }
    state.profile = { name, date, method, cycle, dueDate };
    week = null;
    if (save()) message('Срок сохранён.');
    location.hash = 'home';
  };
  main.querySelector('#install-settings').onclick = showInstall;
  main.querySelector('#export').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, data: state }, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ryadom-' + todayISO() + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const fileInput = main.querySelector('#backup-file');
  main.querySelector('#import').onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      const imported = validateBackup(backup);
      if (confirm('Заменить текущие данные записями из резервной копии?')) {
        state = imported;
        week = null;
        if (save()) message('Копия восстановлена.');
        render();
      }
    } catch {
      message('Не удалось загрузить копию. Выберите JSON-файл, экспортированный из «Рядом».');
    } finally {
      fileInput.value = '';
    }
  };
  main.querySelector('#reset').onclick = () => {
    if (!confirm('Удалить все записи и настройки с этого устройства?')) return;
    state = baseState();
    week = null;
    if (save()) message('Данные удалены.');
    render();
  };
}

function validateBackup(backup) {
  const data = backup?.data;
  if (backup?.version !== 1 || !data || typeof data !== 'object') throw new Error('Invalid backup');
  const text = value => typeof value === 'string';
  const date = value => Number.isFinite(dayNumber(value));
  const timestamp = value => Number.isSafeInteger(value) && value >= 0 && value <= 8.64e15;
  const count = value => Number.isSafeInteger(value) && value >= 0;
  const list = (items, valid) => Array.isArray(items) && items.every(item => item && valid(item));
  const record = item => text(item.id) && timestamp(item.startedAt) && timestamp(item.endedAt);
  const profile = data.profile;
  if (profile !== null && (!profile || !text(profile.name) || !date(profile.dueDate) || !date(profile.date) ||
      !['due', 'period'].includes(profile.method) || !Number.isInteger(profile.cycle) ||
      profile.cycle < 20 || profile.cycle > 45)) throw new Error('Invalid profile');
  if (!list(data.appointments, item => date(item.date) && [item.id, item.title, item.time, item.notes].every(text)) ||
      !list(data.diary, item => date(item.date) && timestamp(item.createdAt) && [item.id, item.mood, item.note].every(text) &&
        Array.isArray(item.symptoms) && item.symptoms.every(text) && (item.weight === null || Number.isFinite(item.weight))) ||
      !list(data.kickHistory, item => record(item) && count(item.count)) ||
      !list(data.contractionHistory, record) ||
      !list(data.checklist, item => text(item.id) && text(item.title) && typeof item.done === 'boolean')) {
    throw new Error('Invalid entries');
  }
  if ((data.kickSession !== null && (!data.kickSession || !timestamp(data.kickSession.startedAt) || !count(data.kickSession.count))) ||
      (data.contractionStart !== null && !timestamp(data.contractionStart))) throw new Error('Invalid timer');
  return Object.fromEntries(Object.keys(baseState()).map(key => [key, data[key]]));
}

function showInstall() {
  document.querySelector('#install-dialog').showModal();
}

function render() {
  featureCleanup?.();
  featureCleanup = undefined;
  const tab = currentTab();
  const active = tools.some(([key]) => key === tab) ? 'tools' : tab === 'weeks' ? 'home' : tab;
  document.querySelector('#navigation').innerHTML = nav.map(([key, title, symbol]) =>
    '<a href="#' + key + '"' + (active === key ? ' aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + title + '</span></a>').join('');
  document.querySelector('#today').textContent = formatDate(todayISO(), { weekday: 'long', day: 'numeric', month: 'long' });
  const views = { home, calendar, settings, weeks, tools: () => pageTitle('Инструменты') + '<div class="tool-grid">' + tools.map(args => toolCard(...args)).join('') };
  main.innerHTML = views[tab] ? views[tab]() : (tab !== 'diary' ? '<a class="back-link" href="#tools">← Инструменты</a>' : '') + renderFeature(tab, state);
  if (tab === 'settings') bindSettings();
  else if (tab === 'calendar') bindCalendar();
  else if (tab === 'weeks') {
    main.querySelector('#week-select').onchange = event => { week = Number(event.target.value); render(); main.querySelector('#week-select').focus(); };
    main.querySelectorAll('[data-week]').forEach(button => button.onclick = () => { week = Number(button.dataset.week); render(); main.querySelector('#week-select').focus(); });
  } else if (!views[tab]) featureCleanup = bindFeature(tab, main, state, save, render);
}

document.querySelector('#settings-link').innerHTML = icon('settings');
document.querySelector('#install').onclick = showInstall;
document.querySelector('.skip').onclick = event => { event.preventDefault(); main.focus(); };
window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
});
let renderedDay = todayISO();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && todayISO() !== renderedDay) {
    renderedDay = todayISO();
    render();
  }
});
render();
if (startupMessage) message(startupMessage);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => message('Офлайн-режим пока недоступен.'));
}
