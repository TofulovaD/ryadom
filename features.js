import { dayNumber, escapeHTML as escapeHtml, todayISO as localDateKey } from './core.mjs';
import { getLanguage, getLocale } from './i18n.mjs';
import { downloadReminder, readReminders, reminderFields } from './reminders.mjs';

const moods = {
  calm: 'Спокойно',
  happy: 'Радостно',
  anxious: 'Тревожно',
  tired: 'Устала',
  sad: 'Грустно',
  unknown: 'Не знаю',
  other: 'Другое',
};
const symptoms = {
  nausea: 'Тошнота',
  fatigue: 'Усталость',
  heartburn: 'Изжога',
  headache: 'Головная боль',
  backache: 'Боль в спине',
  swelling: 'Отёчность',
  'appetite-change': 'Изменение аппетита',
  'sleep-problems': 'Проблемы со сном',
  vomiting: 'Рвота',
  dizziness: 'Головокружение',
  bloating: 'Вздутие',
  constipation: 'Запор',
  diarrhea: 'Диарея',
  'breast-tenderness': 'Чувствительность груди',
  'frequent-urination': 'Частое мочеиспускание',
  'leg-cramps': 'Судороги в ногах',
  'pelvic-discomfort': 'Дискомфорт в области таза',
  'nasal-congestion': 'Заложенность носа',
  'sensitive-smell': 'Чувствительность к запахам',
  'food-cravings': 'Тяга к определённым продуктам',
  'skin-itching': 'Зуд кожи',
  'dry-mouth': 'Сухость во рту',
  unknown: 'Не знаю',
  other: 'Другое',
};
const essentials = [
  ['birth-documents', 'Собрать документы для роддома'],
  ['hospital-checklist', 'Уточнить список вещей в роддоме'],
  ['baby-clothes', 'Подготовить одежду для малыша'],
  ['going-home-bag', 'Собрать сумку на выписку'],
  ['baby-sleep-space', 'Подготовить место для сна малыша'],
];

const translations = {
  'Интимная жизнь': ['Intimacy', 'Інтимне життя'],
  'Выберите дату и отметьте то, что хотите записать.': ['Choose a date and mark what you want to log.', 'Оберіть дату й позначте те, що хочете записати.'],
  'Записи об интимной жизни': ['Intimacy history', 'Записи про інтимне життя'],
  'Секс': ['Sex', 'Секс'],
  'С защитой': ['Protected', 'Із захистом'],
  'Без защиты': ['Unprotected', 'Без захисту'],
  'Оргазм': ['Orgasm', 'Оргазм'],
  'Спокойно': ['Calm', 'Спокійно'],
  'Радостно': ['Happy', 'Радісно'],
  'Тревожно': ['Anxious', 'Тривожно'],
  'Устала': ['Tired', 'Втомлена'],
  'Грустно': ['Sad', 'Сумно'],
  'Не знаю': ['Not sure', 'Не знаю'],
  'Другое': ['Other', 'Інше'],
  'Тошнота': ['Nausea', 'Нудота'],
  'Усталость': ['Fatigue', 'Втома'],
  'Изжога': ['Heartburn', 'Печія'],
  'Головная боль': ['Headache', 'Головний біль'],
  'Боль в спине': ['Back pain', 'Біль у спині'],
  'Отёчность': ['Swelling', 'Набряки'],
  'Изменение аппетита': ['Change in appetite', 'Зміна апетиту'],
  'Проблемы со сном': ['Trouble sleeping', 'Проблеми зі сном'],
  'Собрать документы для роддома': ['Gather documents for the hospital', 'Зібрати документи для пологового будинку'],
  'Уточнить список вещей в роддоме': ['Check what to bring to the hospital', 'Уточнити список речей для пологового будинку'],
  'Подготовить одежду для малыша': ['Get baby clothes ready', 'Підготувати одяг для малюка'],
  'Собрать сумку на выписку': ['Pack a bag for going home', 'Зібрати сумку на виписку'],
  'Подготовить место для сна малыша': ['Set up a place for the baby to sleep', 'Підготувати місце для сну малюка'],
  'Дневник': ['Journal', 'Щоденник'],
  'Записывайте, как проходит беременность, чтобы вернуться к этим заметкам позже.': [
    'Write about your pregnancy so you can come back to your notes later.',
    'Записуйте, як минає вагітність, щоб повернутися до цих нотаток пізніше.',
  ],
  'Новая запись': ['New entry', 'Новий запис'],
  'Дата': ['Date', 'Дата'],
  'Настроение': ['Mood', 'Настрій'],
  'Можно выбрать несколько вариантов': ['Choose as many as you like', 'Можна обрати кілька варіантів'],
  'Другое настроение (необязательно)': ['Other mood (optional)', 'Інший настрій (необов’язково)'],
  'Другие симптомы (необязательно)': ['Other symptoms (optional)', 'Інші симптоми (необов’язково)'],
  'Самочувствие': ['Symptoms', 'Самопочуття'],
  'Вес, кг': ['Weight, kg', 'Вага, кг'],
  'Например, 64,5': ['E.g. 64.5', 'Наприклад, 64,5'],
  'Заметка': ['Note', 'Нотатка'],
  'Что хочется запомнить?': ['What would you like to remember?', 'Що хочеться запам’ятати?'],
  'Сохранить запись': ['Save entry', 'Зберегти запис'],
  'Отмена': ['Cancel', 'Скасувати'],
  'Записи': ['Entries', 'Записи'],
  'Вес: {weight} кг': ['Weight: {weight} kg', 'Вага: {weight} кг'],
  'Изменить': ['Edit', 'Редагувати'],
  'Удалить': ['Delete', 'Видалити'],
  'Удалить запись': ['Delete entry', 'Видалити запис'],
  'Здесь появятся записи о вашем самочувствии.': ['Your journal entries will appear here.', 'Тут з’являться записи про ваше самопочуття.'],
  'Отметьте самочувствие, добавьте вес или напишите заметку.': [
    'Choose a mood or symptom, enter your weight, or write a note.',
    'Оберіть настрій чи симптом, введіть вагу або напишіть нотатку.',
  ],
  'Изменить запись': ['Edit entry', 'Редагувати запис'],
  'График веса': ['Weight chart', 'Графік ваги'],
  'Просматривайте изменения веса по записям в дневнике.': ['Review weight changes from your journal entries.', 'Переглядайте зміни ваги за записами в щоденнику.'],
  'Добавить вес в дневнике': ['Log weight in the journal', 'Записати вагу в щоденнику'],
  'Добавьте вес в запись дневника, чтобы построить график.': ['Add your weight to a journal entry to start the chart.', 'Додайте вагу до запису в щоденнику, щоб побудувати графік.'],
  'Вес в килограммах по датам записей': ['Weight in kilograms by entry date', 'Вага в кілограмах за датами записів'],
  'История веса': ['Weight history', 'Історія ваги'],
  '{weight} кг': ['{weight} kg', '{weight} кг'],
  'Шевеления': ['Baby movements', 'Рухи малюка'],
  'Начните отсчёт и нажимайте кнопку каждый раз, когда хотите отметить движение.': [
    'Start a session and tap the button each time you want to log a movement.',
    'Почніть підрахунок і натискайте кнопку щоразу, коли хочете відмітити рух.',
  ],
  'Движений за сеанс': ['Movements this session', 'Рухів за сеанс'],
  'Отметить движение': ['Log a movement', 'Відмітити рух'],
  'Завершить': ['Finish', 'Завершити'],
  'Начать отсчёт': ['Start counting', 'Почати підрахунок'],
  'Если малыш шевелится реже обычного, перестал шевелиться или характер движений изменился, сразу свяжитесь с врачом или роддомом. Не ждите окончания подсчёта.': [
    'If your baby is moving less than usual, has stopped moving, or their movement pattern has changed, contact your clinician or maternity unit right away. Do not wait to finish counting.',
    'Якщо малюк рухається рідше, ніж зазвичай, перестав рухатися або характер рухів змінився, одразу зв’яжіться з лікарем або пологовим відділенням. Не чекайте завершення підрахунку.',
  ],
  'История шевелений': ['Movement history', 'Історія рухів'],
  'Движений: {count} · Время: {time}': ['Movements: {count} · Time: {time}', 'Рухів: {count} · Час: {time}'],
  'Удалить сеанс подсчёта': ['Delete counting session', 'Видалити сеанс підрахунку'],
  'Завершённые сеансы сохранятся здесь.': ['Finished sessions will appear here.', 'Тут зберігатимуться завершені сеанси.'],
  'Таймер схваток': ['Contraction timer', 'Таймер перейм'],
  'Отметьте начало и конец каждой схватки. Интервал считается от начала предыдущей до начала следующей.': [
    'Log the start and end of each contraction. The interval runs from the start of one contraction to the start of the next.',
    'Відмічайте початок і кінець кожної перейми. Інтервал рахується від початку однієї перейми до початку наступної.',
  ],
  'Готов к отсчёту': ['Ready to time', 'Готовий до відліку'],
  'Идёт отсчёт': ['Timer running', 'Триває відлік'],
  'Начало схватки': ['Start contraction', 'Початок перейми'],
  'Конец схватки': ['End contraction', 'Кінець перейми'],
  'Если думаете, что начались роды, свяжитесь с врачом или роддомом.': [
    'If you think labour has started, contact your clinician or maternity unit.',
    'Якщо гадаєте, що пологи почалися, зв’яжіться з лікарем або пологовим відділенням.',
  ],
  'История схваток': ['Contraction history', 'Історія перейм'],
  'Длительность: {time}': ['Duration: {time}', 'Тривалість: {time}'],
  'Интервал: {time}': ['Interval: {time}', 'Інтервал: {time}'],
  'Удалить запись о схватке': ['Delete contraction record', 'Видалити запис про перейму'],
  'Здесь будут длительность и время начала каждой записи.': [
    'Each record will show when the contraction started and how long it lasted.',
    'Тут з’являться час початку та тривалість кожної перейми.',
  ],
  'Список дел': ['Checklist', 'Список справ'],
  'Подготовьте всё нужное к встрече с малышом.': ['Get everything ready for your baby’s arrival.', 'Підготуйте все необхідне до зустрічі з малюком.'],
  'Подготовка': ['Getting ready', 'Підготовка'],
  'Готово {done} из {total}': ['{done} of {total} done', 'Виконано {done} із {total}'],
  'Выполнено дел': ['Tasks completed', 'Виконані справи'],
  'Изменить дело': ['Edit task', 'Редагувати справу'],
  'Удалить дело': ['Delete task', 'Видалити справу'],
  'Новое дело': ['New task', 'Нова справа'],
  'Например, выбрать коляску': ['E.g. choose a stroller', 'Наприклад, вибрати візочок'],
  'Добавить': ['Add', 'Додати'],
  'Введите название дела.': ['Enter a name for the task.', 'Введіть назву справи.'],
  'Название дела': ['Task name', 'Назва справи'],
  'Сохранить': ['Save', 'Зберегти'],
  'Срок (необязательно)': ['Due date (optional)', 'Строк (необов’язково)'],
  'В календарь': ['Add to calendar', 'До календаря'],
  'Рвота': ['Vomiting', 'Блювання'],
  'Головокружение': ['Dizziness', 'Запаморочення'],
  'Вздутие': ['Bloating', 'Здуття'],
  'Запор': ['Constipation', 'Закреп'],
  'Диарея': ['Diarrhoea', 'Діарея'],
  'Чувствительность груди': ['Breast tenderness', 'Чутливість грудей'],
  'Частое мочеиспускание': ['Frequent urination', 'Часте сечовипускання'],
  'Судороги в ногах': ['Leg cramps', 'Судоми в ногах'],
  'Дискомфорт в области таза': ['Pelvic discomfort', 'Дискомфорт у ділянці таза'],
  'Заложенность носа': ['Blocked nose', 'Закладеність носа'],
  'Чувствительность к запахам': ['Sensitivity to smells', 'Чутливість до запахів'],
  'Тяга к определённым продуктам': ['Food cravings', 'Потяг до певних продуктів'],
  'Зуд кожи': ['Itchy skin', 'Свербіж шкіри'],
  'Сухость во рту': ['Dry mouth', 'Сухість у роті'],
};

function ft(source, values = {}) {
  const index = { en: 0, uk: 1 }[getLanguage()];
  const translation = translations[source]?.[index] ?? source;
  return translation.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

const otherPrefix = 'other:';

function optionId(options, value) {
  if (value.startsWith(otherPrefix)) return 'other';
  return Object.entries(options).find(([id, label]) => id === value || label === value)?.[0] ?? value;
}

function otherText(value) {
  return value.startsWith(otherPrefix) ? value.slice(otherPrefix.length) : '';
}

function encodeOption(value, customText) {
  const text = customText.trim();
  return value === 'other' && text ? otherPrefix + text : value;
}

function optionLabel(options, value) {
  const label = options[optionId(options, value)];
  const details = otherText(value);
  if (details) return `${ft('Другое')} — ${details}`;
  return typeof label === 'string' ? ft(label) : value;
}

const symptomEmoji = {
  nausea:'🤢', fatigue:'😴', heartburn:'🔥', headache:'🤕', backache:'😣', swelling:'💧',
  'appetite-change':'🍽️', 'sleep-problems':'🌙', vomiting:'🤮', dizziness:'😵‍💫', bloating:'🎈',
  constipation:'🪨', diarrhea:'🚽', 'breast-tenderness':'🩷', 'frequent-urination':'🚻',
  'leg-cramps':'🦵', 'pelvic-discomfort':'😖', 'nasal-congestion':'🤧', 'sensitive-smell':'👃',
  'food-cravings':'🍓', 'skin-itching':'🖐️', 'dry-mouth':'🥤', unknown:'❔', other:'📝'
};

export function calendarDiary({dailyMarks, diary}) {
  const days = new Map();
  function add(date, key, emoji, label) {
    if (!days.has(date)) days.set(date, new Map());
    days.get(date).set(key, {emoji, label});
  }
  for (const [date, marks] of Object.entries(dailyMarks)) {
    if (marks.some(key => Object.hasOwn(intimacyChoices,key))) add(date,'sex','💗',ft('Интимная жизнь'));
  }
  for (const {date, symptoms: values} of diary) {
    for (const value of values) {
      const key = optionId(symptoms,value);
      add(date,key,symptomEmoji[key] || '📝',optionLabel(symptoms,value));
    }
  }
  return days;
}

function starterLabel({ id, title }) {
  const preset = essentials[id];
  if (preset && (title === preset[0] || title === preset[1])) return preset[1];
  return undefined;
}

export function checklistTitle(item) {
  const label = starterLabel(item);
  return label ? ft(label) : item.title;
}

const formatters = new Map();
function localeFormats() {
  const locale = getLocale();
  if (!formatters.has(locale)) {
    formatters.set(locale, {
      date: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
      shortDate: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }),
      time: new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }),
      weight: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
    });
  }
  return formatters.get(locale);
}

export function createFeatureState() {
  return {
    diary: [],
    kickSession: null,
    kickHistory: [],
    contractionStart: null,
    contractionHistory: [],
    checklist: essentials.map(([title], index) => ({ id: String(index), title, done: false })),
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
  const { date, time } = localeFormats();
  return `${date.format(value)} · ${time.format(value)}`;
}

function dateValue(value) {
  return new Date(`${value}T12:00:00`);
}

function page(title, description, body) {
  return `<section class="feature-page" aria-label="${escapeHtml(ft(title))}">
    <header class="feature-heading">
      <h1>${ft(title)}</h1>
      <p class="feature-copy">${ft(description)}</p>
    </header>
    ${body}
  </section>`;
}

function history(title, items, empty) {
  return `<section class="feature-card">
    <h2>${ft(title)}</h2>
    ${items.length ? `<ul class="feature-list">${items.join('')}</ul>` : `<p class="feature-empty">${ft(empty)}</p>`}
  </section>`;
}

function deleteButton(id, label) {
  return `<button class="feature-btn feature-btn--secondary" type="button" data-delete="${escapeHtml(id)}" aria-label="${ft(label)}">${ft('Удалить')}</button>`;
}

function advice(message) {
  return `<aside class="feature-card feature-advice">
    <p>${ft(message)}</p>
  </aside>`;
}

function entryMoods(entry) {
  return entry.moods ?? (entry.mood ? [entry.mood] : []);
}

function diaryChoices({ name, label, options, otherLabel }) {
  return `<fieldset class="diary-choices">
    <legend>${ft(label)}</legend>
    <div class="diary-choices-list">
      ${Object.entries(options).map(([id, title]) => `<label class="diary-choice">
        <input type="checkbox" name="${name}" value="${id}">
        <span>${ft(title)}</span>
      </label>`).join('')}
    </div>
    <label class="feature-field" hidden>
      ${ft(otherLabel)}
      <input type="text" name="${name}Other" maxlength="150">
    </label>
  </fieldset>`;
}

const intimacyChoices = { sex: 'Секс', protected: 'С защитой', unprotected: 'Без защиты', orgasm: 'Оргазм' };
const intimacyPaths = {
    sex: '<path d="M12 20.5 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8a4.6 4.6 0 0 1 6.5 6.5Z"/>',
    protected: '<path d="M12 3.5 5 6.6v5.1c0 3.9 2.8 7.3 7 9 4.2-1.7 7-5.1 7-9V6.6Z"/><path d="m9 12 2 2 4-4"/>',
    unprotected: '<rect x="5.5" y="10" width="13" height="10" rx="2.5"/><path d="M9 10V7.5a3 3 0 0 1 5.2-2M12 14v2"/>',
    orgasm: '<path d="M12 4.5c0 4 2.8 7.5 7 7.5-4.2 0-7 3.5-7 7.5 0-4-2.8-7.5-7-7.5 4.2 0 7-3.5 7-7.5Z"/><path d="M19 4v4m-2-2h4M5 17v4m-2-2h4"/>',
};

function intimacyIcon(key) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${intimacyPaths[key]}</svg>`;
}

function intimacyLabel(key) {
  return `${intimacyIcon(key)}<span>${ft(intimacyChoices[key])}</span>`;
}

function intimacyHistory(dailyMarks) {
  const { date } = localeFormats();
  return Object.entries(dailyMarks)
    .filter(([, values]) => values.some(key => Object.hasOwn(intimacyChoices, key)))
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, values]) => {
      const displayedDate = date.format(dateValue(day));
      const formattedDay = escapeHtml(day);
      return `<li class="diary-intimacy-event">
        <time datetime="${formattedDay}">${displayedDate}</time>
        <div class="diary-intimacy-actions">
          <button type="button" data-intimacy-edit="${formattedDay}" aria-label="${ft('Изменить')}, ${displayedDate}">${ft('Изменить')}</button>
          <button type="button" data-intimacy-delete="${formattedDay}" aria-label="${ft('Удалить')}, ${displayedDate}">${ft('Удалить')}</button>
        </div>
        <ul class="diary-intimacy-badges">
          ${Object.keys(intimacyChoices).filter(key => values.includes(key)).map(key => `<li>${intimacyLabel(key)}</li>`).join('')}
        </ul>
      </li>`;
    }).join('');
}

function intimacyPage(day, dailyMarks) {
  return `<section class="feature-card diary-intimacy" data-intimacy>
    <h2>${ft('Интимная жизнь')}</h2>
    <p class="feature-copy">${ft('Выберите дату и отметьте то, что хотите записать.')}</p>
    <label class="feature-field">${ft('Дата')}
      <input type="date" name="intimacyDate" value="${day}">
    </label>
    <div class="diary-intimacy-choices" role="group" aria-label="${ft('Интимная жизнь')}">
      ${Object.keys(intimacyChoices).map(key => `<label class="diary-choice">
        <input type="checkbox" data-intimacy-mark="${key}">
        <span class="diary-intimacy-option">${intimacyLabel(key)}</span>
      </label>`).join('')}
    </div>
    <ul class="feature-list" aria-label="${ft('Записи об интимной жизни')}" data-intimacy-history>${intimacyHistory(dailyMarks)}</ul>
  </section>`;
}

function diaryPage({ diary, dailyMarks = {} }) {
  const today = localDateKey();
  const { date, weight } = localeFormats();
  const entries = [...diary].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  return page('Дневник', 'Записывайте, как проходит беременность, чтобы вернуться к этим заметкам позже.', `
    <a class="feature-btn feature-btn--secondary" href="#weight">${ft('График веса')}</a>
    ${intimacyPage(today, dailyMarks)}
    <form class="feature-card feature-form" data-diary>
      <h2 data-diary-title>${ft('Новая запись')}</h2>
      <input type="hidden" name="entryId">
      <label class="feature-field">${ft('Дата')}
        <input type="date" name="date" value="${today}" max="${today}" required>
      </label>
      <p class="diary-choice-hint">${ft('Можно выбрать несколько вариантов')}</p>
      ${diaryChoices({ name: 'moods', label: 'Настроение', options: moods, otherLabel: 'Другое настроение (необязательно)' })}
      ${diaryChoices({ name: 'symptoms', label: 'Самочувствие', options: symptoms, otherLabel: 'Другие симптомы (необязательно)' })}
      <label class="feature-field">${ft('Вес, кг')}
        <input type="number" name="weight" inputmode="decimal" min="0.01" step="0.01" placeholder="${ft('Например, 64,5')}">
      </label>
      <label class="feature-field">${ft('Заметка')}
        <textarea name="note" rows="3" maxlength="2000" placeholder="${ft('Что хочется запомнить?')}"></textarea>
      </label>
      <p class="feature-feedback" data-diary-feedback role="status" hidden></p>
      <div class="feature-row">
        <button class="feature-btn" type="submit">${ft('Сохранить запись')}</button>
        <button class="feature-btn feature-btn--secondary" type="button" data-diary-cancel hidden>${ft('Отмена')}</button>
      </div>
    </form>
    ${history('Записи', entries.map((entry) => `
      <li class="feature-item">
        <strong>${date.format(dateValue(entry.date))}</strong>
        ${entryMoods(entry).length ? `<p>${ft('Настроение')}: ${entryMoods(entry).map((mood) => escapeHtml(optionLabel(moods, mood))).join(' · ')}</p>` : ''}
        ${entry.symptoms.length ? `<p>${entry.symptoms.map((symptom) => escapeHtml(optionLabel(symptoms, symptom))).join(' · ')}</p>` : ''}
        ${entry.weight === null ? '' : `<p>${ft('Вес: {weight} кг', { weight: weight.format(entry.weight) })}</p>`}
        ${entry.note ? `<p class="feature-note">${escapeHtml(entry.note)}</p>` : ''}
        <div class="feature-row">
          <button class="feature-btn feature-btn--secondary" type="button" data-edit="${escapeHtml(entry.id)}">${ft('Изменить')}</button>
          ${deleteButton(entry.id, 'Удалить запись')}
        </div>
      </li>`), 'Здесь появятся записи о вашем самочувствии.')}
  `);
}

function weightRecords(diary) {
  return diary
    .filter((entry) => Number.isFinite(entry.weight) && entry.weight > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
}

function weightRange(records) {
  let low = records[0].weight;
  let high = low;
  for (const { weight } of records) {
    low = Math.min(low, weight);
    high = Math.max(high, weight);
  }
  return { low, high };
}

function weightPage({ diary }) {
  const records = weightRecords(diary);
  const add = `<a class="feature-btn" href="#diary">${ft('Добавить вес в дневнике')}</a>`;
  const title = 'График веса';
  const description = 'Просматривайте изменения веса по записям в дневнике.';
  if (!records.length) {
    return page(title, description, `
      <section class="feature-card feature-chart-empty">
        <p>${ft('Добавьте вес в запись дневника, чтобы построить график.')}</p>
        ${add}
      </section>
    `);
  }

  const { date, shortDate, weight } = localeFormats();
  const { low, high } = weightRange(records);
  const first = records[0];
  const last = records.at(-1);
  const spansYears = first.date.slice(0, 4) !== last.date.slice(0, 4);
  const axisDate = spansYears ? date : shortDate;
  return page(title, description, `
    <section class="feature-card">
      <figure class="feature-chart">
        <div class="feature-chart-grid" aria-hidden="true">
          <div class="feature-chart-scale">
            <span>${weight.format(high)}</span>
            ${high === low ? '' : `<span>${weight.format(low)}</span>`}
          </div>
          <canvas class="feature-chart-plot" data-weight-chart width="640" height="240"></canvas>
          <div class="feature-chart-dates">
            <span>${axisDate.format(dateValue(first.date))}</span>
            ${first.date === last.date ? '' : `<span>${axisDate.format(dateValue(last.date))}</span>`}
          </div>
        </div>
        <figcaption class="feature-chart-caption">${ft('Вес в килограммах по датам записей')}</figcaption>
      </figure>
      ${add}
    </section>
    ${history('История веса', records.reverse().map((entry) => `
      <li class="feature-item feature-row">
        <strong><time datetime="${escapeHtml(entry.date)}">${date.format(dateValue(entry.date))}</time></strong>
        <span>${ft('{weight} кг', { weight: weight.format(entry.weight) })}</span>
      </li>`), '')}
  `);
}

function drawWeightChart(canvas, diary) {
  const chart = canvas.getContext('2d');
  if (!chart) return;

  const records = weightRecords(diary);
  const { low, high } = weightRange(records);
  const firstDay = dayNumber(records[0].date);
  const days = dayNumber(records.at(-1).date) - firstDay;
  const range = high - low;
  const { width, height } = canvas;
  const padding = 12;
  const theme = getComputedStyle(canvas);
  const color = theme.getPropertyValue('--purple');
  const points = records.map((entry) => ({
    x: days ? padding + (dayNumber(entry.date) - firstDay) / days * (width - 2 * padding) : width / 2,
    y: range ? height - padding - (entry.weight - low) / range * (height - 2 * padding) : height / 2,
  }));

  chart.strokeStyle = theme.getPropertyValue('--line');
  chart.lineWidth = 2;
  chart.beginPath();
  for (const y of range ? [padding, height / 2, height - padding] : [height / 2]) {
    chart.moveTo(padding, y);
    chart.lineTo(width - padding, y);
  }
  chart.stroke();

  chart.strokeStyle = color;
  chart.fillStyle = color;
  chart.lineWidth = 4;
  chart.lineJoin = 'round';
  chart.beginPath();
  chart.moveTo(points[0].x, points[0].y);
  for (const { x, y } of points.slice(1)) chart.lineTo(x, y);
  chart.stroke();

  for (const { x, y } of points) {
    chart.beginPath();
    chart.arc(x, y, 5, 0, Math.PI * 2);
    chart.fill();
  }
}

function kicksPage({ kickSession, kickHistory }) {
  return page('Шевеления', 'Начните отсчёт и нажимайте кнопку каждый раз, когда хотите отметить движение.', `
    <section class="feature-card feature-timer">
      <span>${ft('Движений за сеанс')}</span>
      <strong class="feature-count" data-count aria-live="polite">${kickSession?.count ?? 0}</strong>
      ${kickSession ? `<span data-timer>${elapsed(Date.now() - kickSession.startedAt)}</span>
        <div class="feature-row">
          <button class="feature-btn" type="button" data-kick-add>${ft('Отметить движение')}</button>
          <button class="feature-btn feature-btn--secondary" type="button" data-kick-stop>${ft('Завершить')}</button>
        </div>` : `<button class="feature-btn" type="button" data-kick-start>${ft('Начать отсчёт')}</button>`}
    </section>
    ${advice(
      'Если малыш шевелится реже обычного, перестал шевелиться или характер движений изменился, сразу свяжитесь с врачом или роддомом. Не ждите окончания подсчёта.',
    )}
    ${history('История шевелений', kickHistory.map((session) => `
      <li class="feature-item">
        <strong>${timestamp(session.startedAt)}</strong>
        <p>${ft('Движений: {count} · Время: {time}', { count: session.count, time: elapsed(session.endedAt - session.startedAt) })}</p>
        ${deleteButton(session.id, 'Удалить сеанс подсчёта')}
      </li>`), 'Завершённые сеансы сохранятся здесь.')}
  `);
}

function contractionsPage({ contractionStart, contractionHistory }) {
  return page('Таймер схваток', 'Отметьте начало и конец каждой схватки. Интервал считается от начала предыдущей до начала следующей.', `
    <section class="feature-card feature-timer">
      <span>${ft(contractionStart === null ? 'Готов к отсчёту' : 'Идёт отсчёт')}</span>
      <strong class="feature-count" data-timer>${contractionStart === null ? '00:00' : elapsed(Date.now() - contractionStart)}</strong>
      ${contractionStart === null
        ? `<button class="feature-btn" type="button" data-contraction-start>${ft('Начало схватки')}</button>`
        : `<button class="feature-btn" type="button" data-contraction-stop>${ft('Конец схватки')}</button>`}
    </section>
    ${advice(
      'Если думаете, что начались роды, свяжитесь с врачом или роддомом.',
    )}
    ${history('История схваток', contractionHistory.map((record, index) => {
      const previous = contractionHistory[index + 1];
      const duration = ft('Длительность: {time}', { time: elapsed(record.endedAt - record.startedAt) });
      const interval = previous ? ft('Интервал: {time}', { time: elapsed(record.startedAt - previous.startedAt) }) : '';
      return `<li class="feature-item">
        <strong>${timestamp(record.startedAt)}</strong>
        <p>${interval ? `${duration} · ${interval}` : duration}</p>
        ${deleteButton(record.id, 'Удалить запись о схватке')}
      </li>`;
    }), 'Здесь будут длительность и время начала каждой записи.')}
  `);
}

function checklistPage({ checklist }) {
  const done = checklist.filter((item) => item.done).length;
  const sorted = [...checklist].sort((a, b) => (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99'));
  const { date } = localeFormats();
  return page('Список дел', 'Подготовьте всё нужное к встрече с малышом.', `
    <section class="feature-card">
      <h2>${ft('Подготовка')}</h2>
      <p class="feature-copy" aria-live="polite" data-progress>${ft('Готово {done} из {total}', { done, total: checklist.length })}</p>
      <progress class="feature-progress" aria-label="${ft('Выполнено дел')}" max="${checklist.length || 1}" value="${done}"></progress>
      <ul class="feature-list feature-checklist">${sorted.map((item) => `
        <li class="feature-item feature-row">
          <label class="feature-check">
            <input type="checkbox" data-check="${escapeHtml(item.id)}" ${item.done ? 'checked' : ''}>
            <span>${escapeHtml(checklistTitle(item))}
              ${item.date ? `<time class="diary-task-date" datetime="${escapeHtml(item.date)}">${date.format(dateValue(item.date))}</time>` : ''}
            </span>
          </label>
          <div class="feature-row">
            ${item.date ? `<button class="feature-btn feature-btn--secondary" type="button" data-task-calendar="${escapeHtml(item.id)}">${ft('В календарь')}</button>` : ''}
            <button class="feature-btn feature-btn--secondary" type="button" data-edit="${escapeHtml(item.id)}" aria-label="${ft('Изменить дело')}">${ft('Изменить')}</button>
            ${deleteButton(item.id, 'Удалить дело')}
          </div>
        </li>`).join('')}</ul>
      <form class="feature-form" data-checklist>
        <label class="feature-field">
          <span data-checklist-label>${ft('Новое дело')}</span>
          <input type="text" name="title" maxlength="150" placeholder="${ft('Например, выбрать коляску')}" required>
        </label>
        <label class="feature-field">${ft('Срок (необязательно)')}
          <input type="date" name="date">
        </label>
        <div data-task-reminders hidden>${reminderFields([])}</div>
        <div class="feature-row">
          <button class="feature-btn" type="submit">${ft('Добавить')}</button>
          <button class="feature-btn feature-btn--secondary" type="button" data-checklist-cancel hidden>${ft('Отмена')}</button>
        </div>
      </form>
    </section>
  `);
}

export function renderFeature(tab, state) {
  switch (tab) {
    case 'diary': return diaryPage(state);
    case 'weight': return weightPage(state);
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
  const moodChoices = bindDiaryChoices(form, 'moods', moods);
  const symptomChoices = bindDiaryChoices(form, 'symptoms', symptoms);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const id = data.get('entryId');
    const existing = state.diary.find((entry) => entry.id === id);
    const selectedMoods = moodChoices.read(data);
    const entry = {
      id: existing?.id ?? newId(),
      createdAt: existing?.createdAt ?? Date.now(),
      date: data.get('date'),
      mood: selectedMoods[0] ?? '',
      moods: selectedMoods,
      symptoms: symptomChoices.read(data),
      weight: data.get('weight') ? fields.namedItem('weight').valueAsNumber : null,
      note: data.get('note').trim(),
    };

    if (!entry.mood && !entry.symptoms.length && entry.weight === null && !entry.note) {
      feedback.textContent = ft('Отметьте самочувствие, добавьте вес или напишите заметку.');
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
    title.textContent = ft('Новая запись');
    cancel.hidden = true;
    feedback.hidden = true;
    moodChoices.restore([]);
    symptomChoices.restore([]);
  });

  for (const button of root.querySelectorAll('[data-edit]')) {
    button.addEventListener('click', () => {
      const entry = state.diary.find((item) => item.id === button.dataset.edit);
      fields.namedItem('entryId').value = entry.id;
      fields.namedItem('date').value = entry.date;
      moodChoices.restore(entryMoods(entry));
      fields.namedItem('weight').value = entry.weight ?? '';
      fields.namedItem('note').value = entry.note;
      symptomChoices.restore(entry.symptoms);
      title.textContent = ft('Изменить запись');
      cancel.hidden = false;
      feedback.hidden = true;
      fields.namedItem('date').focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start' });
    });
  }
}

function bindDiaryChoices(form, name, options) {
  const choices = [...form.querySelectorAll(`[name="${name}"]`)];
  const other = choices.find((choice) => choice.value === 'other');
  const custom = form.elements.namedItem(name + 'Other');
  const toggle = () => { custom.parentElement.hidden = !other.checked; };
  other.addEventListener('change', toggle);
  return {
    read: data => data.getAll(name).map(value => encodeOption(value, custom.value)),
    restore(values) {
      const selected = values.map(value => optionId(options, value));
      for (const choice of choices) choice.checked = selected.includes(choice.value);
      custom.value = otherText(values.find(value => value.startsWith(otherPrefix)) ?? '');
      toggle();
    },
  };
}

function bindIntimacy(root, state, save) {
  const dailyMarks = state.dailyMarks ??= {};
  const section = root.querySelector('[data-intimacy]');
  const date = section.querySelector('[name="intimacyDate"]');
  const historyList = section.querySelector('[data-intimacy-history]');
  const choices = [...section.querySelectorAll('[data-intimacy-mark]')];
  const marksForDay = () => dailyMarks[date.value] ?? [];
  function showDay() {
    const marks = marksForDay();
    const validDate = date.value && date.validity.valid;
    for (const choice of choices) {
      choice.disabled = !validDate;
      choice.checked = marks.includes(choice.dataset.intimacyMark);
    }
  }
  showDay();
  date.addEventListener('change', showDay);
  historyList.addEventListener('click', event => {
    const button = event.target.closest('[data-intimacy-edit], [data-intimacy-delete]');
    if (!button) return;
    if (button.dataset.intimacyDelete) {
      const day = button.dataset.intimacyDelete;
      const remaining = dailyMarks[day].filter(key => !Object.hasOwn(intimacyChoices, key));
      if (remaining.length) dailyMarks[day] = remaining;
      else delete dailyMarks[day];
      save();
      showDay();
      historyList.innerHTML = intimacyHistory(dailyMarks);
      date.focus({ preventScroll: true });
      return;
    }
    date.value = button.dataset.intimacyEdit;
    showDay();
    date.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'nearest' });
  });
  for (const choice of choices) {
    choice.addEventListener('change', () => {
      const key = choice.dataset.intimacyMark;
      const marks = new Set(marksForDay());
      if (choice.checked) {
        marks.add(key);
        if (key === 'protected' || key === 'unprotected') marks.add('sex');
      } else {
        marks.delete(key);
        if (key === 'sex') {
          marks.delete('protected');
          marks.delete('unprotected');
        }
      }
      if (marks.size) dailyMarks[date.value] = [...marks];
      else delete dailyMarks[date.value];
      save();
      showDay();
      historyList.innerHTML = intimacyHistory(dailyMarks);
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
  const date = form.elements.namedItem('date');
  const reminderOptions = form.querySelector('[data-task-reminders]');
  const label = form.querySelector('[data-checklist-label]');
  const submit = form.querySelector('[type="submit"]');
  const cancel = form.querySelector('[data-checklist-cancel]');
  let editingItem;

  const showReminderOptions = () => { reminderOptions.hidden = !date.value; };
  date.addEventListener('change', showReminderOptions);
  field.addEventListener('input', () => field.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = field.value.trim();
    if (!title) {
      field.setCustomValidity(ft('Введите название дела.'));
      field.reportValidity();
      return;
    }
    const timing = { date: date.value, reminders: date.value ? readReminders(form) : [] };
    if (!editingItem) {
      state.checklist.push({ id: newId(), title, done: false, ...timing });
    } else if (title !== checklistTitle(editingItem)) {
      if (starterLabel(editingItem)) editingItem.id = newId();
      editingItem.title = title;
    }
    if (editingItem) Object.assign(editingItem, timing);
    persist();
  });

  cancel.addEventListener('click', () => {
    editingItem = undefined;
    form.reset();
    field.setCustomValidity('');
    reminderOptions.innerHTML = reminderFields([]);
    showReminderOptions();
    label.textContent = ft('Новое дело');
    submit.textContent = ft('Добавить');
    cancel.hidden = true;
  });

  for (const button of root.querySelectorAll('[data-edit]')) {
    button.addEventListener('click', () => {
      editingItem = state.checklist.find((item) => item.id === button.dataset.edit);
      field.value = checklistTitle(editingItem);
      date.value = editingItem.date || '';
      reminderOptions.innerHTML = reminderFields(editingItem.reminders ?? []);
      showReminderOptions();
      field.setCustomValidity('');
      label.textContent = ft('Название дела');
      submit.textContent = ft('Сохранить');
      cancel.hidden = false;
      field.focus();
      form.scrollIntoView({ block: 'nearest' });
    });
  }

  for (const button of root.querySelectorAll('[data-task-calendar]')) {
    button.addEventListener('click', () => {
      const item = state.checklist.find((entry) => entry.id === button.dataset.taskCalendar);
      downloadReminder({
        title: checklistTitle(item),
        date: item.date,
        time: '09:00',
        notes: '',
        id: 'checklist-' + item.id,
        reminders: item.reminders ?? [],
      });
    });
  }

  for (const checkbox of root.querySelectorAll('[data-check]')) {
    checkbox.addEventListener('change', () => {
      const item = state.checklist.find((entry) => entry.id === checkbox.dataset.check);
      item.done = checkbox.checked;
      const done = state.checklist.filter((entry) => entry.done).length;
      root.querySelector('[data-progress]').textContent = ft('Готово {done} из {total}', { done, total: state.checklist.length });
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
      bindIntimacy(root, state, save);
      break;
    case 'weight': {
      const canvas = root.querySelector('[data-weight-chart]');
      if (canvas) drawWeightChart(canvas, state.diary);
      return undefined;
    }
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
