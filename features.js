import { escapeHTML as escapeHtml, todayISO as localDateKey } from './core.mjs';

const moods = ['Спокойно', 'Радостно', 'Тревожно', 'Устала', 'Грустно'];
const symptoms = ['Тошнота', 'Усталость', 'Изжога', 'Головная боль', 'Боль в спине', 'Отёчность', 'Изменение аппетита', 'Проблемы со сном'];
const essentials = [
  'Собрать документы для роддома',
  'Уточнить список вещей в роддоме',
  'Подготовить одежду для малыша',
  'Собрать сумку на выписку',
  'Подготовить место для сна малыша',
];

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('ru-RU', {
  hour: 'numeric',
  minute: '2-digit',
});
const weightFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

export function createFeatureState() {
  return {
    diary: [],
    kickSession: null,
    kickHistory: [],
    contractionStart: null,
    contractionHistory: [],
    checklist: essentials.map((title, index) => ({ id: String(index), title, done: false })),
  };
}

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function elapsed(milliseconds) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const remainder = String(seconds % 60).padStart(2, '0');
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}`
    : `${String(minutes).padStart(2, '0')}:${remainder}`;
}

function timestamp(value) {
  return `${dateFormat.format(value)} · ${timeFormat.format(value)}`;
}

function page(title, description, body) {
  return `<section class="feature-page" aria-label="${title}">
    <header class="feature-heading">
      <h1>${title}</h1>
      <p class="feature-copy">${description}</p>
    </header>
    ${body}
  </section>`;
}

function history(title, items, empty) {
  return `<section class="feature-card">
    <h2>${title}</h2>
    ${items.length ? `<ul class="feature-list">${items.join('')}</ul>` : `<p class="feature-empty">${empty}</p>`}
  </section>`;
}

function deleteButton(id, label) {
  return `<button class="feature-btn feature-btn--secondary" type="button" data-delete="${escapeHtml(id)}" aria-label="${label}">Удалить</button>`;
}

function advice(message, url) {
  return `<aside class="feature-card feature-advice">
    <p>${message}</p>
    <a href="${url}" target="_blank" rel="noopener noreferrer">Источник · NHS</a>
  </aside>`;
}

function diaryPage({ diary }) {
  const today = localDateKey();
  const entries = [...diary].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  return page('Дневник', 'Записывайте, как проходит беременность, чтобы вернуться к этим заметкам позже.', `
    <form class="feature-card feature-form" data-diary>
      <h2 data-diary-title>Новая запись</h2>
      <input type="hidden" name="entryId">
      <label class="feature-field">Дата
        <input type="date" name="date" value="${today}" max="${today}" required>
      </label>
      <label class="feature-field">Настроение
        <select name="mood">
          <option value="">Не выбрано</option>
          ${moods.map((mood) => `<option value="${mood}">${mood}</option>`).join('')}
        </select>
      </label>
      <fieldset class="feature-symptoms">
        <legend>Самочувствие</legend>
        ${symptoms.map((symptom) => `<label class="feature-chip"><input type="checkbox" name="symptoms" value="${symptom}"><span>${symptom}</span></label>`).join('')}
      </fieldset>
      <label class="feature-field">Вес, кг
        <input type="number" name="weight" inputmode="decimal" min="0.01" step="0.01" placeholder="Например, 64,5">
      </label>
      <label class="feature-field">Заметка
        <textarea name="note" rows="3" maxlength="2000" placeholder="Что хочется запомнить?"></textarea>
      </label>
      <p class="feature-feedback" data-diary-feedback role="status" hidden></p>
      <div class="feature-row">
        <button class="feature-btn" type="submit">Сохранить запись</button>
        <button class="feature-btn feature-btn--secondary" type="button" data-diary-cancel hidden>Отмена</button>
      </div>
    </form>
    ${history('Записи', entries.map((entry) => `
      <li class="feature-item">
        <strong>${dateFormat.format(new Date(`${entry.date}T12:00:00`))}</strong>
        ${entry.mood ? `<p>Настроение: ${escapeHtml(entry.mood)}</p>` : ''}
        ${entry.symptoms.length ? `<p>${entry.symptoms.map(escapeHtml).join(' · ')}</p>` : ''}
        ${entry.weight === null ? '' : `<p>Вес: ${weightFormat.format(entry.weight)} кг</p>`}
        ${entry.note ? `<p class="feature-note">${escapeHtml(entry.note)}</p>` : ''}
        <div class="feature-row">
          <button class="feature-btn feature-btn--secondary" type="button" data-edit="${escapeHtml(entry.id)}">Изменить</button>
          ${deleteButton(entry.id, 'Удалить запись')}
        </div>
      </li>`), 'Здесь появятся записи о вашем самочувствии.')}
  `);
}

function kicksPage({ kickSession, kickHistory }) {
  return page('Шевеления', 'Начните отсчёт и нажимайте кнопку каждый раз, когда хотите отметить движение.', `
    <section class="feature-card feature-timer">
      <span>Движений за сеанс</span>
      <strong class="feature-count" data-count aria-live="polite">${kickSession?.count ?? 0}</strong>
      ${kickSession ? `<span data-timer>${elapsed(Date.now() - kickSession.startedAt)}</span>
        <div class="feature-row">
          <button class="feature-btn" type="button" data-kick-add>Отметить движение</button>
          <button class="feature-btn feature-btn--secondary" type="button" data-kick-stop>Завершить</button>
        </div>` : `<button class="feature-btn" type="button" data-kick-start>Начать отсчёт</button>`}
    </section>
    ${advice(
      'Если малыш шевелится реже обычного, перестал шевелиться или характер движений изменился, сразу свяжитесь с врачом или роддомом. Не ждите окончания подсчёта.',
      'https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/',
    )}
    ${history('История шевелений', kickHistory.map((session) => `
      <li class="feature-item">
        <strong>${timestamp(session.startedAt)}</strong>
        <p>Движений: ${session.count} · Время: ${elapsed(session.endedAt - session.startedAt)}</p>
        ${deleteButton(session.id, 'Удалить сеанс подсчёта')}
      </li>`), 'Завершённые сеансы сохранятся здесь.')}
  `);
}

function contractionsPage({ contractionStart, contractionHistory }) {
  return page('Таймер схваток', 'Отметьте начало и конец каждой схватки. Интервал считается от начала предыдущей до начала следующей.', `
    <section class="feature-card feature-timer">
      <span>${contractionStart === null ? 'Готов к отсчёту' : 'Идёт отсчёт'}</span>
      <strong class="feature-count" data-timer>${contractionStart === null ? '00:00' : elapsed(Date.now() - contractionStart)}</strong>
      ${contractionStart === null
        ? `<button class="feature-btn" type="button" data-contraction-start>Начало схватки</button>`
        : `<button class="feature-btn" type="button" data-contraction-stop>Конец схватки</button>`}
    </section>
    ${advice(
      'Если думаете, что начались роды, свяжитесь с врачом или роддомом.',
      'https://www.nhs.uk/pregnancy/labour-and-birth/signs-that-labour-has-begun/',
    )}
    ${history('История схваток', contractionHistory.map((record, index) => {
      const previous = contractionHistory[index + 1];
      return `<li class="feature-item">
        <strong>${timestamp(record.startedAt)}</strong>
        <p>Длительность: ${elapsed(record.endedAt - record.startedAt)}${previous ? ` · Интервал: ${elapsed(record.startedAt - previous.startedAt)}` : ''}</p>
        ${deleteButton(record.id, 'Удалить запись о схватке')}
      </li>`;
    }), 'Здесь будут длительность и время начала каждой записи.')}
  `);
}

function checklistPage({ checklist }) {
  const done = checklist.filter((item) => item.done).length;
  return page('Список дел', 'Подготовьте всё нужное к встрече с малышом.', `
    <section class="feature-card">
      <h2>Подготовка</h2>
      <p class="feature-copy" aria-live="polite" data-progress>Готово ${done} из ${checklist.length}</p>
      <progress class="feature-progress" aria-label="Выполнено дел" max="${checklist.length || 1}" value="${done}"></progress>
      <ul class="feature-list feature-checklist">${checklist.map((item) => `
        <li class="feature-item feature-row">
          <label class="feature-check">
            <input type="checkbox" data-check="${escapeHtml(item.id)}" ${item.done ? 'checked' : ''}>
            <span>${escapeHtml(item.title)}</span>
          </label>
          <div class="feature-row">
            <button class="feature-btn feature-btn--secondary" type="button" data-edit="${escapeHtml(item.id)}" aria-label="Изменить дело">Изменить</button>
            ${deleteButton(item.id, 'Удалить дело')}
          </div>
        </li>`).join('')}</ul>
      <form class="feature-form" data-checklist>
        <label class="feature-field">
          <span data-checklist-label>Новое дело</span>
          <input type="text" name="title" maxlength="150" placeholder="Например, выбрать коляску" required>
        </label>
        <div class="feature-row">
          <button class="feature-btn" type="submit">Добавить</button>
          <button class="feature-btn feature-btn--secondary" type="button" data-checklist-cancel hidden>Отмена</button>
        </div>
      </form>
    </section>
  `);
}

export function renderFeature(tab, state) {
  switch (tab) {
    case 'diary': return diaryPage(state);
    case 'kicks': return kicksPage(state);
    case 'contractions': return contractionsPage(state);
    case 'checklist': return checklistPage(state);
    default: return '';
  }
}

function bindDiary(root, state, persist) {
  const form = root.querySelector('[data-diary]');
  const fields = form.elements;
  const feedback = form.querySelector('[data-diary-feedback]');
  const cancel = form.querySelector('[data-diary-cancel]');
  const title = form.querySelector('[data-diary-title]');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const id = data.get('entryId');
    const existing = state.diary.find((entry) => entry.id === id);
    const entry = {
      id: existing?.id ?? newId(),
      createdAt: existing?.createdAt ?? Date.now(),
      date: data.get('date'),
      mood: data.get('mood'),
      symptoms: data.getAll('symptoms'),
      weight: data.get('weight') ? fields.namedItem('weight').valueAsNumber : null,
      note: data.get('note').trim(),
    };

    if (!entry.mood && !entry.symptoms.length && entry.weight === null && !entry.note) {
      feedback.textContent = 'Отметьте самочувствие, добавьте вес или напишите заметку.';
      feedback.hidden = false;
      return;
    }

    if (existing) Object.assign(existing, entry);
    else state.diary.unshift(entry);
    persist();
  });

  cancel.addEventListener('click', () => {
    form.reset();
    fields.namedItem('entryId').value = '';
    title.textContent = 'Новая запись';
    cancel.hidden = true;
    feedback.hidden = true;
  });

  for (const button of root.querySelectorAll('[data-edit]')) {
    button.addEventListener('click', () => {
      const entry = state.diary.find((item) => item.id === button.dataset.edit);
      fields.namedItem('entryId').value = entry.id;
      fields.namedItem('date').value = entry.date;
      fields.namedItem('mood').value = entry.mood;
      fields.namedItem('weight').value = entry.weight ?? '';
      fields.namedItem('note').value = entry.note;
      for (const checkbox of form.querySelectorAll('[name="symptoms"]')) {
        checkbox.checked = entry.symptoms.includes(checkbox.value);
      }
      title.textContent = 'Изменить запись';
      cancel.hidden = false;
      feedback.hidden = true;
      fields.namedItem('date').focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start' });
    });
  }
}

function bindKicks(root, state, save, persist) {
  root.querySelector('[data-kick-start]')?.addEventListener('click', () => {
    state.kickSession = { startedAt: Date.now(), count: 0 };
    persist();
  });
  root.querySelector('[data-kick-add]')?.addEventListener('click', () => {
    state.kickSession.count += 1;
    root.querySelector('[data-count]').textContent = state.kickSession.count;
    save();
  });
  root.querySelector('[data-kick-stop]')?.addEventListener('click', () => {
    state.kickHistory.unshift({ id: newId(), ...state.kickSession, endedAt: Date.now() });
    state.kickSession = null;
    persist();
  });
}

function bindContractions(root, state, persist) {
  root.querySelector('[data-contraction-start]')?.addEventListener('click', () => {
    state.contractionStart = Date.now();
    persist();
  });
  root.querySelector('[data-contraction-stop]')?.addEventListener('click', () => {
    state.contractionHistory.unshift({ id: newId(), startedAt: state.contractionStart, endedAt: Date.now() });
    state.contractionStart = null;
    persist();
  });
}

function bindChecklist(root, state, save, persist) {
  const form = root.querySelector('[data-checklist]');
  const field = form.elements.namedItem('title');
  const label = form.querySelector('[data-checklist-label]');
  const submit = form.querySelector('[type="submit"]');
  const cancel = form.querySelector('[data-checklist-cancel]');
  let editingItem;

  field.addEventListener('input', () => field.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = field.value.trim();
    if (!title) {
      field.setCustomValidity('Введите название дела.');
      field.reportValidity();
      return;
    }
    if (editingItem) editingItem.title = title;
    else state.checklist.push({ id: newId(), title, done: false });
    persist();
  });

  cancel.addEventListener('click', () => {
    editingItem = undefined;
    field.value = '';
    field.setCustomValidity('');
    label.textContent = 'Новое дело';
    submit.textContent = 'Добавить';
    cancel.hidden = true;
  });

  for (const button of root.querySelectorAll('[data-edit]')) {
    button.addEventListener('click', () => {
      editingItem = state.checklist.find((item) => item.id === button.dataset.edit);
      field.value = editingItem.title;
      field.setCustomValidity('');
      label.textContent = 'Название дела';
      submit.textContent = 'Сохранить';
      cancel.hidden = false;
      field.focus();
    });
  }

  for (const checkbox of root.querySelectorAll('[data-check]')) {
    checkbox.addEventListener('change', () => {
      const item = state.checklist.find((entry) => entry.id === checkbox.dataset.check);
      item.done = checkbox.checked;
      const done = state.checklist.filter((entry) => entry.done).length;
      root.querySelector('[data-progress]').textContent = `Готово ${done} из ${state.checklist.length}`;
      root.querySelector('progress').value = done;
      save();
    });
  }
}

const historyKeys = { diary: 'diary', kicks: 'kickHistory', contractions: 'contractionHistory', checklist: 'checklist' };

export function bindFeature(tab, root, state, save, refresh) {
  const persist = () => {
    save();
    refresh();
  };

  switch (tab) {
    case 'diary':
      bindDiary(root, state, persist);
      break;
    case 'kicks':
      bindKicks(root, state, save, persist);
      break;
    case 'contractions':
      bindContractions(root, state, persist);
      break;
    case 'checklist':
      bindChecklist(root, state, save, persist);
      break;
    default:
      return undefined;
  }

  for (const button of root.querySelectorAll('[data-delete]')) {
    button.addEventListener('click', () => {
      const key = historyKeys[tab];
      state[key] = state[key].filter((item) => item.id !== button.dataset.delete);
      persist();
    });
  }

  const startedAt = tab === 'kicks' ? state.kickSession?.startedAt : state.contractionStart;
  const timer = root.querySelector('[data-timer]');
  if (!timer || startedAt == null) return undefined;

  const updateTimer = () => {
    timer.textContent = elapsed(Date.now() - startedAt);
  };
  updateTimer();
  const interval = setInterval(updateTimer, 250);
  return () => clearInterval(interval);
}
