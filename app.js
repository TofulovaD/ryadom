import { dayNumber, todayISO, addDays, formatDate as localizedDate, dueFromPeriod, pregnancyAt, escapeHTML as esc, calendarMonth, shiftMonth } from './core.mjs';
import {pushPanel, syncPush} from './push.mjs';
import { renderFeature, bindFeature, createFeatureState, checklistTitle } from './features.js';
import { getWeekNotes } from './weeks.mjs';
import { downloadReminder, dueAlerts, readReminders, reminderFields, validReminders } from './reminders.mjs';
import { readPhotoAlbum, migratePhotoAlbum, exportPhotoAlbum, replacePhotoAlbum } from './photos.mjs';
import { babyCard, openPortrait } from './baby.mjs';
import { showWelcome } from './welcome.mjs';
import { birthPlanFields, bindExtra, createExtraState, extraLimits, hospitalBagGroups, isJournalPhotoSource, renderExtra } from './extras.mjs';
import { appName, getLanguage, getLocale, languages, setLanguage, t } from './i18n.mjs';

const formatDate = (date, options) => localizedDate(date, options, getLocale());

const storageKey = 'ryadom-v1';
const nav = [['home', 'Сегодня', 'home'], ['calendar', 'Календарь', 'calendar'], ['diary', 'Дневник', 'book'], ['tools', 'Инструменты', 'grid']];
const tools = [
  ['weeks', 'По неделям', 'Размер малыша и советы', 'seed'],
  ['kicks', 'Шевеления', 'Записать движения малыша', 'heart'],
  ['contractions', 'Схватки', 'Длительность и интервалы', 'clock'],
  ['weight', 'История веса', 'График по записям дневника', 'chart'],
  ['album', 'Фотоальбом', 'Фотографии по датам', 'camera'],
  ['checklist', 'Список дел', 'Подготовка к рождению', 'check'],
  ['bag', 'Сумка в роддом', 'Списки вещей по разделам', 'bag'],
  ['birthplan', 'План родов', 'Пожелания и контакты', 'book'],
];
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
  camera: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="m8 6 1-2h6l1 2"/><circle cx="12" cy="13" r="3"/>',
  chart: '<path d="M4 3v17h17M8 15l4-4 3 2 5-6"/>',
  bag: '<rect x="4" y="7" width="16" height="14" rx="3"/><path d="M8 7V5c0-1 .9-2 2-2h4c1.1 0 2 1 2 2v2"/>',
  seed: '<path d="M20 4c-9 0-14 3-14 9a5 5 0 0 0 5 5c6 0 9-5 9-14ZM4 20l9-10"/>',
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + iconPaths[name] + '</svg>';
const markers = { sex:'Секс', protected:'С защитой', unprotected:'Без защиты', orgasm:'Оргазм', sleep:'Сон', walk:'Прогулка' };
const calendarMarks = ['sleep', 'walk'];
const hasCalendarMarks = marks => marks?.some(key => calendarMarks.includes(key));
const baseState = () => ({ profile: null, appointments: [], dailyMarks:{}, ...createFeatureState(), ...createExtraState() });
let albumReady = false;
const extraTabs = ['album', 'birthplan', 'bag'];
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
  status.textContent = t(text);
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.hidden = true; }, 5500);
}

function save(data = state) {
  try {
    const stored = albumReady ? {...data, photos:undefined} : data;
    localStorage.setItem(storageKey, JSON.stringify(stored));
    if (data === state) syncPush(scheduledEntries);
    return true;
  } catch {
    message('Не удалось сохранить данные. Сделайте резервную копию в настройках.');
    return false;
  }
}

function scheduledEntries() {
  const tasks = state.checklist.filter(item => item.date).map(item => ({
    ...item, title:checklistTitle(item), time:'09:00', task:true,
  }));
  return [...state.appointments, ...tasks].sort(appointmentOrder);
}

const seenAlerts = new Set();
function checkAlerts() {
  if (document.hidden) return;
  const fresh = dueAlerts(scheduledEntries()).filter(item => !seenAlerts.has(item.key));
  if (!fresh.length) return;
  fresh.forEach(item => seenAlerts.add(item.key));
  message(t('Напоминания') + ' · ' + fresh.map(item => item.text).join(' / '));
}

function currentTab() {
  const tab = location.hash.slice(1);
  return [...nav.map(([key]) => key), ...tools.map(([key]) => key), 'settings'].includes(tab) ? tab : 'home';
}

function pageTitle(title, copy = '') {
  return '<header class="page-title"><h1>' + title + '</h1>' + (copy ? '<p>' + copy + '</p>' : '') + '</header>';
}

function toolCard(tab, title, copy, symbol) {
  return '<a class="tool-card ' + tab + '" href="#' + tab + '"><span class="tool-icon">' + icon(symbol) + '</span><strong>' + t(title) + '</strong><span>' + t(copy) + '</span>' + icon('arrow') + '</a>';
}

function home() {
  const today = todayISO();
  const profile = state.profile;
  const term = profile?.dueDate ? pregnancyAt(profile.dueDate, today) : null;
  const upcoming = scheduledEntries().find(item => !item.done && item.date >= today);
  const greeting = profile?.name ? t('Привет, {name}!', { name: esc(profile.name) }) : t('Ваше пространство ожидания');
  const showBaby = term && term.weeks >= 0 && term.weeks <= 42;
  const remaining = term && t(term.remaining > 0 ? 'До ПДР · {days} дн.' : term.remaining === 0 ? 'ПДР сегодня' : 'После ПДР · {days} дн.', {days: Math.abs(term.remaining)});
  const summary = term && `<div class="hero-term"><strong>${term.weeks}</strong> ${t('нед.')} <strong>${term.days}</strong> ${t('дн.')}</div>
    <div class="countdown">${remaining}<progress value="${term.progress}" max="1" aria-label="${t('Срок до ПДР')}"></progress></div>`;
  const welcome = `<section class="hero"><div class="hero-copy"><h2>${t('Маленькие шаги к большой встрече')}</h2>
    <p>${t('Укажите предполагаемую дату родов или дату последних месячных, чтобы видеть свой срок.')}</p>
    <a class="button" href="#settings">${t('Указать срок')} ${icon('arrow')}</a></div><img src="./hero.webp" alt=""></section>`;
  const preparation = [['checklist','Список дел',state.checklist],['bag','Сумка в роддом',state.bag]].map(([tab,label,items]) => {
    const done = items.filter(item => item.done).length;
    return `<a href="#${tab}"><span>${t(label)}</span><b>${done} / ${items.length}</b>
      <progress value="${done}" max="${items.length || 1}" aria-label="${t(label)}"></progress></a>`;
  }).join('');
  return pageTitle(greeting, term ? t('{number}-й триместр · ПДР {date}', { number: term.trimester, date: formatDate(profile.dueDate, { day: 'numeric', month: 'long' }) }) : t('Календарь, заметки и подготовка к рождению.')) +
    (showBaby ? babyCard(term.weeks,summary) : welcome) +
    '<div class="section-head"><h2>' + t('Быстрые действия') + '</h2><a href="#tools">' + t('Все инструменты') + '</a></div><div class="tool-grid shortcuts">' +
    toolCard('diary', 'Дневник', 'Самочувствие и заметки', 'book') +
    toolCard(...tools[1]) + toolCard(...tools[2]) + toolCard(...tools[4]) + '</div>' +
    '<div class="section-head"><h2>' + t('Подготовка к встрече') + '</h2></div><div class="preparation">' + preparation + '</div>' +
    '<div class="section-head"><h2>' + t('Ближайшая запись') + '</h2><a href="#calendar">' + t('В календарь') + ' ' + icon('arrow') + '</a></div>' +
    '<section class="panel upcoming"><span class="tool-icon">' + icon('calendar') + '</span><div>' +
    (upcoming ? '<strong>' + esc(upcoming.title) + '</strong><p>' + formatDate(upcoming.date, { day: 'numeric', month: 'long' }) + (upcoming.time ? ' · ' + esc(upcoming.time) : '') + '</p>' : '<strong>' + t('Записей пока нет') + '</strong><p>' + t('Добавьте приём, обследование или другое событие.') + '</p>') + '</div></section>';
}

function appointmentOrder(first, second) {
  return (first.date + first.time).localeCompare(second.date + second.time);
}

function calendar() {
  const editing = state.appointments.find(item => item.id === editAppointmentId);
  const appointments = state.appointments.filter(item => item.date === selectedDate).sort(appointmentOrder);
  const datesWithEvents = new Set(scheduledEntries().map(item => item.date));
  const tasks = state.checklist.filter(item => item.date === selectedDate);
  const marks = state.dailyMarks[selectedDate] || [];
  const today = todayISO();
  const grid = calendarMonth(month).map(date => {
    const marked = datesWithEvents.has(date) || state.profile?.dueDate === date || hasCalendarMarks(state.dailyMarks[date]);
    return '<button type="button" class="day' + (date.startsWith(month) ? '' : ' outside') + (date === today ? ' current' : '') + '" data-date="' + date + '" aria-pressed="' + (date === selectedDate) + '" aria-label="' + formatDate(date) + (marked ? t(', есть событие') : '') + '">' + Number(date.slice(-2)) + (marked ? '<i></i>' : '') + '</button>';
  }).join('');
  const events = appointments.map(item => `<li class="event"><div><strong>${esc(item.title)}</strong>
    <span>${esc(item.time || '')}</span><p>${esc(item.notes)}</p>
    <button class="text-btn" type="button" data-ics="${esc(item.id)}">${t('В Календарь iPhone')}</button></div>
    <button class="text-btn" type="button" data-edit="${esc(item.id)}">${t('Изменить')}</button></li>`).join('');
  const dayLabels = Array.from({ length: 7 }, (_, index) => formatDate(addDays('2026-01-05', index), { weekday: 'short' }));
  return pageTitle(t('Календарь'), t('Приёмы, обследования и личные планы.')) +
    '<div class="calendar-layout"><section class="panel calendar"><div class="calendar-head"><button type="button" class="icon-button" data-month="-1" aria-label="' + t('Предыдущий месяц') + '">' + icon('back') + '</button><h2>' + formatDate(month + '-01', { month: 'long', year: 'numeric' }) + '</h2><button type="button" class="icon-button" data-month="1" aria-label="' + t('Следующий месяц') + '">' + icon('next') + '</button></div><div class="calendar-grid">' + dayLabels.map(day => '<span>' + day + '</span>').join('') + grid + '</div><button type="button" class="text-btn" id="go-today">' + t('К сегодняшнему дню') + '</button></section>' +
    '<section class="panel event-panel"><h2>' + formatDate(selectedDate, { day: 'numeric', month: 'long' }) + '</h2>' +
    (state.profile?.dueDate === selectedDate ? '<p class="tag">' + t('Предполагаемая дата родов') + '</p>' : '') +
    `<div class="daily-marks"><h3>${t('Отметки за день')}</h3>${calendarMarks.map(key => `<button type="button" data-mark="${key}" aria-pressed="${marks.includes(key)}">${t(markers[key])}</button>`).join('')}</div>
    ${tasks.map(task => `<label class="feature-check"><input type="checkbox" data-task="${esc(task.id)}" ${task.done?'checked':''}>${esc(checklistTitle(task))}</label>`).join('')}
    <a class="text-btn" href="#checklist">${t('Список дел')}</a>` +
    (events ? '<ul class="event-list">' + events + '</ul>' : tasks.length ? '' : '<p class="muted">' + t('На этот день записей нет.') + '</p>') +
    '<form id="appointment" class="form"><h3>' + t(editing ? 'Изменить запись' : 'Добавить событие') + '</h3><label>' + t('Название') + '<input name="title" placeholder="' + t('Например, приём у врача') + '" required maxlength="100" value="' + esc(editing?.title || '') + '"></label><label>' + t('Время') + '<input name="time" type="time" value="' + esc(editing?.time || '') + '"></label><label>' + t('Заметка') + '<textarea name="notes" rows="2" maxlength="2000">' + esc(editing?.notes || '') + '</textarea></label><div class="form-actions"><button class="button">' + t('Сохранить') + '</button>' +
    (editing ? '<button class="text-btn" id="cancel-event" type="button">' + t('Отмена') + '</button><button class="text-btn danger" id="delete-event" type="button">' + t('Удалить') + '</button>' : '') + '</div></form></section></div>';
}

function weeks() {
  const weekNotes = getWeekNotes(getLanguage());
  const term = state.profile?.dueDate ? pregnancyAt(state.profile.dueDate) : null;
  const current = term ? Math.min(42, Math.max(0, term.weeks)) : null;
  const number = week ?? current ?? 0;
  const note = weekNotes[number];

  return pageTitle(t('По неделям')) +
    `<section class="panel week"><div class="calendar-head">
      <button type="button" class="icon-button" data-week="${number-1}" aria-label="${t('Предыдущая неделя')}" ${number===0?'disabled':''}>${icon('back')}</button>
      <button type="button" id="week-select" aria-expanded="false" aria-controls="week-options" value="${number}">${t('Неделя {week}',{week:number})} ▾</button>
      <button type="button" class="icon-button" data-week="${number+1}" aria-label="${t('Следующая неделя')}" ${number===42?'disabled':''}>${icon('next')}</button>
    </div><div id="week-options" hidden>${weekNotes.map((_,n)=>`<button type="button" data-week="${n}" aria-pressed="${n===number}" class="${n===current?'current':''}">${n}</button>`).join('')}</div></section>` +
    babyCard(number) +
    '<section class="panel week"><span class="overline">' + t('Подготовка и заметки') + '</span><h2>' + esc(note[0]) + '</h2><p>' + esc(note[1]) + '</p><a class="button" href="#diary">' + t('Открыть дневник') + ' ' + icon('arrow') + '</a></section>';
}

function settings() {
  const profile = state.profile;
  const method = profile?.method || 'due';
  return pageTitle(t('Настройки'), t('Срок беременности и ваши данные.')) + `
    <div class="settings-grid">
      <section id="push-settings" class="panel">${pushPanel()}</section>
      <section class="panel">
        <h2>${t('Моя беременность')}</h2><button class="text-btn" type="button" id="replay">${t('Пройти знакомство заново')}</button>
        <form id="profile" class="form">
          <label>${t('Как к вам обращаться')}<input name="name" maxlength="40" autocomplete="given-name" placeholder="${t('Имя, по желанию')}" value="${esc(profile?.name || '')}"></label>
          <label>${t('Способ расчёта')}<select name="method">${[['due','ПДР определил врач'],['period','По последним месячным'],['unknown','Я не знаю'],['other','Другое']].map(([key,label]) => `<option value="${key}"${method === key ? ' selected' : ''}>${t(label)}</option>`).join('')}</select></label>
          <label id="profile-detail">${t('Свой ответ')}<input name="detail" maxlength="160" value="${esc(profile?.detail || '')}"></label>
          <label id="profile-date"><span>${t(method === 'due' ? 'Предполагаемая дата родов' : 'Первый день последних месячных')}</span><input type="date" name="date" required value="${esc(profile?.date || '')}"></label>
          <label id="cycle"${method === 'due' ? ' hidden' : ''}>${t('Длина цикла в днях')}<input type="number" inputmode="numeric" name="cycle" min="20" max="45" value="${profile?.cycle || 28}"></label>
          <p class="muted">${t('Если врач уже определил ПДР, укажите её.')}</p>
          <button class="button">${t('Сохранить')}</button>
        </form>
      </section>
      <section class="panel">
        <h2>${t('Данные на устройстве')}</h2>
        <p>${t('Записи хранятся в этом приложении. Сохраните копию для переноса или восстановления.')}</p>
        <div class="settings-actions">
          <button class="button secondary" id="export" type="button">${t('Скачать копию')}</button>
          <button class="button secondary" id="import" type="button">${t('Загрузить копию')}</button>
          <input id="backup-file" type="file" accept=".json,application/json" hidden>
          <button class="text-btn" id="install-settings" type="button">${t('Добавить на iPhone')}</button>
          <button class="text-btn danger" id="reset" type="button">${t('Удалить все данные')}</button>
        </div>
      </section>
      <section class="panel">
        <h2><label for="app-language">${t('Язык приложения')}</label></h2>
        <div class="form"><select id="app-language">${languages.map(([code, label]) => `<option value="${code}" lang="${code}"${getLanguage() === code ? ' selected' : ''}>${label}</option>`).join('')}</select></div>
      </section>
    </div>`;
}

function bindCalendar() {
  main.querySelectorAll('[data-ics]').forEach(button => button.onclick = () => {
    downloadReminder(state.appointments.find(item => item.id === button.dataset.ics));
  });
  main.querySelectorAll('[data-task]').forEach(box => box.onchange = () => {
    state.checklist.find(item => item.id === box.dataset.task).done = box.checked;
    save();
  });
  const marks = new Set(state.dailyMarks[selectedDate]);
  const buttons = main.querySelectorAll('[data-mark]');
  buttons.forEach(button => button.onclick = () => {
    const key = button.dataset.mark;
    if (marks.has(key)) {
      marks.delete(key);
    } else {
      marks.add(key);
    }
    if (marks.size) state.dailyMarks[selectedDate] = [...marks];
    else delete state.dailyMarks[selectedDate];
    buttons.forEach(item => item.setAttribute('aria-pressed', marks.has(item.dataset.mark)));
    const day = main.querySelector('.day[aria-pressed=true]');
    const marked = hasCalendarMarks([...marks]) || scheduledEntries().some(item => item.date === selectedDate) || state.profile?.dueDate === selectedDate;
    if (marked && !day.querySelector('i')) day.append(document.createElement('i'));
    if (!marked) day.querySelector('i')?.remove();
    save();
  });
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
  const edited = state.appointments.find(item => item.id === editAppointmentId);
  form.querySelector('.form-actions').insertAdjacentHTML('beforebegin', reminderFields(edited?.reminders));
  form.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(form);
    const title = values.get('title').trim();
    if (!title) return message('Введите название события.');
    const entry = { id: editAppointmentId || crypto.randomUUID(), date: selectedDate, title, time: values.get('time'), notes: values.get('notes').trim(), reminders:readReminders(form) };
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
      if (!confirm(t('Удалить событие?'))) return;
      state.appointments = state.appointments.filter(item => item.id !== editAppointmentId);
      editAppointmentId = null;
      if (save()) message('Событие удалено.');
      render();
    };
  }
}

function bindSettings() {
  main.querySelector('#replay').onclick = setupJournal;
  const form = main.querySelector('#profile');
  const dateInput = form.elements.date;
  const methodInput = form.elements.method;
  methodInput.onchange = () => {
    const period = methodInput.value === 'period';
    const dated = period || methodInput.value === 'due';
    dateInput.disabled = !dated;
    main.querySelector('#profile-date').hidden = !dated;
    main.querySelector('#profile-detail').hidden = methodInput.value !== 'other';
    form.elements.cycle.disabled = !period;
    document.querySelector('#profile-date span').textContent = t(period ? 'Первый день последних месячных' : 'Предполагаемая дата родов');
    document.querySelector('#cycle').hidden = !period;
    dateInput.value = state.profile?.method === methodInput.value ? state.profile.date : '';
  };
  methodInput.onchange();
  main.querySelector('#app-language').onchange = event => {
    applyLanguage(event.target.value);
    main.querySelector('#app-language').focus();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const date = dateInput.value;
    const method = methodInput.value;
    if (method === 'unknown' || method === 'other') {
      state.profile = { name, method, date:'', dueDate:'', cycle:28, detail:method === 'other' ? form.elements.detail.value.trim() : '' };
      week = null;
      if (save()) message('Данные сохранены.');
      location.hash = 'home';
      return;
    }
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
  main.querySelector('#export').onclick = async () => {
    let photos;
    try {
      photos = albumReady ? await exportPhotoAlbum() : state.photos;
    } catch {
      return message('Не удалось открыть фотоальбом.');
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, data: {...state, photos} })], { type: 'application/json' }));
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
      if (confirm(t('Заменить текущие данные записями из резервной копии?'))) {
        await replaceJournal(imported, 'Копия восстановлена.');
      }
    } catch {
      message('Не удалось загрузить копию. Выберите JSON-файл, экспортированный из «Рядом».');
    } finally {
      fileInput.value = '';
    }
  };
  main.querySelector('#reset').onclick = async () => {
    if (!confirm(t('Удалить все записи и настройки с этого устройства?'))) return;
    await replaceJournal(baseState(), 'Данные удалены.');
  };
}

async function replaceJournal(next, confirmation) {
  if (!albumReady) return message('Не удалось открыть фотоальбом.');
  const layout = document.querySelector('.layout');
  layout.inert = true;
  try {
    if (!save(next)) return;
    next.photos = await replacePhotoAlbum(next.photos);
    state = next;
    syncPush(scheduledEntries);
    week = null;
    editAppointmentId = null;
    render();
    message(confirmation);
  } catch {
    save();
    message('Не удалось открыть фотоальбом.');
  } finally {
    layout.inert = false;
  }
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
  if (profile !== null) {
    const dated = ['due','period'].includes(profile?.method) && date(profile.date) && date(profile.dueDate);
    const pending = ['unknown','other'].includes(profile?.method) && !profile.date && !profile.dueDate &&
      text(profile.detail) && profile.detail.length <= 160;
    if ((!dated && !pending) || !text(profile.name) || !Number.isInteger(profile.cycle) ||
        profile.cycle < 20 || profile.cycle > 45) throw new Error('Invalid profile');
  }
  const dailyMarks = data.dailyMarks ?? {};
  if (typeof dailyMarks !== 'object' || Array.isArray(dailyMarks) ||
      !Object.entries(dailyMarks).every(([day, flags]) => date(day) && Array.isArray(flags) &&
        flags.every(key => text(key) && Object.hasOwn(markers,key)))) throw new Error('Invalid marks');
  if (!list(data.appointments, item => date(item.date) && validReminders(item.reminders) && [item.id, item.title, item.time, item.notes].every(text)) ||
      !list(data.diary, item => date(item.date) && timestamp(item.createdAt) && [item.id, item.mood, item.note].every(text) &&
        (item.moods === undefined || (Array.isArray(item.moods) && item.moods.every(text))) &&
        Array.isArray(item.symptoms) && item.symptoms.every(text) && (item.weight === null || Number.isFinite(item.weight))) ||
      !list(data.kickHistory, item => record(item) && count(item.count)) ||
      !list(data.contractionHistory, record) ||
      !list(data.checklist, item => text(item.id) && text(item.title) && typeof item.done === 'boolean' &&
        (!item.date || date(item.date)) && validReminders(item.reminders))) {
    throw new Error('Invalid entries');
  }
  if ((data.kickSession !== null && (!data.kickSession || !timestamp(data.kickSession.startedAt) || !count(data.kickSession.count))) ||
      (data.contractionStart !== null && !timestamp(data.contractionStart))) throw new Error('Invalid timer');
  const { photos, birthPlan, bag } = { ...createExtraState(), ...data };
  if (!list(photos, photo => text(photo.id) && date(photo.date) && text(photo.caption) &&
      photo.caption.length <= extraLimits.caption && isJournalPhotoSource(photo.src)) ||
      photos.length > extraLimits.photoCount ||
      photos.reduce((total, photo) => total + photo.src.length, 0) > extraLimits.photoBytes ||
      !birthPlan || !birthPlanFields.every(field => text(birthPlan[field]) && birthPlan[field].length <= extraLimits.plan) ||
      !Array.isArray(bag) || bag.length > extraLimits.bagCount || !list(bag, item => text(item.id) && hospitalBagGroups.includes(item.group) && text(item.title) &&
        item.title.length <= extraLimits.bagTitle && typeof item.done === 'boolean')) {
    throw new Error('Invalid preparation data');
  }
  const restored = { ...data, photos, birthPlan, bag, dailyMarks };
  return Object.fromEntries(Object.keys(baseState()).map(key => [key, restored[key]]));
}

function showInstall() {
  const dialog = document.querySelector('#install-dialog');
  dialog.innerHTML = `<form method="dialog"><button class="icon-button close" aria-label="${t('Закрыть')}">×</button></form>
    <h2>${t('Добавить «Рядом» на iPhone')}</h2>
    <ol><li>${t('Откройте приложение в Safari по HTTPS.')}</li><li>${t('Нажмите «Поделиться» и «На экран „Домой“».')}</li><li>${t('Включите «Открывать как веб-приложение» и нажмите «Добавить».')}</li></ol>
    <p>${t('Откройте «Рядом» с новой иконки. Если записи уже внесены в Safari, перенесите их через резервную копию в настройках.')}</p>`;
  dialog.showModal();
}

function applyLanguage(code) {
  const saved = setLanguage(code);
  syncPush(scheduledEntries);
  status.hidden = true;
  render();
  if (!saved) message('Не удалось сохранить выбор языка.');
}

function render() {
  const reminder = location.hash.match(/^#calendar\/(\d{4}-\d{2}-\d{2})$/);
  if (reminder) {
    selectedDate = reminder[1];
    month = selectedDate.slice(0,7);
    editAppointmentId = null;
    history.replaceState(null, '', '#calendar');
  }
  featureCleanup?.();
  featureCleanup = undefined;
  const tab = currentTab();
  const active = tab === 'weight' ? 'diary' : tools.some(([key]) => key === tab) ? 'tools' : tab;
  document.documentElement.lang = getLanguage();
  document.title = appName() + ' · ' + t('Дневник беременности');
  document.querySelector('#brand-name').textContent = appName();
  document.querySelector('#mobile-brand-name').textContent = appName();
  document.querySelector('.brand small').textContent = t('Дневник беременности');
  document.querySelector('.skip').textContent = t('К содержанию');
  document.querySelector('#install').textContent = t('Добавить на iPhone');
  document.querySelector('#settings-link').setAttribute('aria-label', t('Настройки'));
  document.querySelector('#navigation').setAttribute('aria-label', t('Основное меню'));
  document.querySelector('#navigation').innerHTML = nav.map(([key, title, symbol]) =>
    '<a href="#' + key + '"' + (active === key ? ' aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + t(title) + '</span></a>').join('');
  document.querySelector('#today').textContent = formatDate(todayISO(), { weekday: 'long', day: 'numeric', month: 'long' });
  const views = { home, calendar, settings, weeks, tools: () => pageTitle(t('Инструменты')) + '<div class="tool-grid">' + tools.map(args => toolCard(...args)).join('') };
  const extra = extraTabs.includes(tab);
  const back = ['diary', 'weight'].includes(tab) ? '' : '<a class="back-link" href="#tools">' + t('← Инструменты') + '</a>';
  main.innerHTML = views[tab] ? views[tab]() : back + (extra ? renderExtra(tab, state) : renderFeature(tab, state));
  if (tab === 'settings') {
    bindSettings();
    main.querySelector('#push-settings').onclick = event => {
      const action = event.target.closest('[data-push]')?.dataset.push;
      if (action) syncPush(scheduledEntries,action);
    };
  }
  else if (tab === 'calendar') bindCalendar();
  else if (tab === 'weeks') {
    const selector = main.querySelector('#week-select');
    const options = main.querySelector('#week-options');
    selector.onclick = () => {
      options.hidden = !options.hidden;
      selector.setAttribute('aria-expanded', String(!options.hidden));
    };
    main.querySelectorAll('[data-week]').forEach(button => button.onclick = () => {
      week = Number(button.dataset.week);
      render();
    });
  } else if (tab === 'album' && !albumReady) main.innerHTML = pageTitle(t('Фотоальбом'), t('Не удалось открыть фотоальбом.'));
  else if (extra) bindExtra(tab, main, state, save, render, message);
  else if (!views[tab]) featureCleanup = bindFeature(tab, main, state, save, render);
}

document.querySelector('#settings-link').innerHTML = icon('settings');
document.querySelector('#install').onclick = showInstall;
document.addEventListener('gesturestart', event => event.preventDefault(), {passive:false});
document.addEventListener('touchmove', event => {
  if (event.touches.length > 1) event.preventDefault();
}, {passive:false});
document.addEventListener('click', event => {
  const button = event.target.closest('.baby-open');
  if (button) openPortrait(button);
});
document.querySelector('.skip').onclick = event => { event.preventDefault(); main.focus(); };
window.addEventListener('hashchange', () => {
  week = null;
  render();
  document.querySelector('.workspace').scrollTop = 0;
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
async function setupJournal() {
  await showWelcome(profile => {
    const previous = state.profile;
    state.profile = profile;
    if (save()) {
      week = null;
      return true;
    }
    state.profile = previous;
    return false;
  }, state.profile);
  render();
}

async function start() {
  try {
    const legacy = state.photos;
    await migratePhotoAlbum(legacy);
    state.photos = await readPhotoAlbum();
    albumReady = true;
    if (legacy.length) save();
  } catch {
    startupMessage = 'Не удалось открыть фотоальбом.';
  }
  if (!state.profile) await setupJournal();
  else render();
  document.querySelector('.layout').hidden = false;
  if (startupMessage) message(startupMessage);
  else checkAlerts();
  setInterval(checkAlerts, 20000);
  document.addEventListener('visibilitychange', checkAlerts);
  syncPush(scheduledEntries);
  window.addEventListener('online', () => syncPush(scheduledEntries));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncPush(scheduledEntries);
  });
}
start();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => message('Офлайн-режим пока недоступен.'));
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type === 'reminder') location.hash = event.data.hash;
  });
}
