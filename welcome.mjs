import { addDays, dayNumber, dueFromPeriod, escapeHTML, formatDate, pregnancyAt, todayISO } from './core.mjs';
import { appName, getLanguage, getLocale, languages, setLanguage, t as appText } from './i18n.mjs';
import { babyButton } from './baby.mjs';

const translations = {
  'Давайте знакомиться': ['Let’s get to know you', 'Познайомимося'],
  'Однажды вы откроете дневник и вспомните, как всё начиналось. Какое имя вы хотите видеть в приветствии?': ['One day you’ll open this journal and remember how it all began. What name would you like to see in your greeting?', 'Одного дня ви відкриєте щоденник і згадаєте, як усе починалося. Яке ім’я ви хочете бачити у привітанні?'],
  'С чего начнём отсчёт?': ['Where shall we start?', 'З чого почнемо відлік?'],
  'Я знаю срок в неделях': ['I know my weeks and days', 'Я знаю термін у тижнях'],
  'Не знаю': ['I don’t know', 'Не знаю'],
  'Другое': ['Other', 'Інше'],
  'Уточнение, по желанию': ['Details, optional', 'Уточнення, за бажанням'],
  'Можете добавить заметку о том, как хотите указать срок.': ['Add a note about how you’d like to enter your pregnancy dates.', 'Можете додати нотатку про те, як хочете вказати термін.'],
  'Срок пока не указан': ['Pregnancy dates are unset', 'Термін поки не вказано'],
  'Срок можно указать позже в настройках.': ['You can add your pregnancy dates later in Settings.', 'Термін можна вказати пізніше в налаштуваннях.'],
  'Полных недель': ['Full weeks', 'Повних тижнів'],
  'Дней': ['Days', 'Днів'],
  'Пропустить рассказ': ['Skip stories', 'Пропустити розповідь'],
  'На какой вы неделе?': ['How far along are you?', 'Який у вас термін?'],
  'Выберите срок на сегодня. Дату родов мы рассчитаем автоматически.': ['Choose today’s gestational age. We’ll calculate your due date.', 'Виберіть термін на сьогодні. Дату пологів ми розрахуємо автоматично.'],
  'Пропустить настройку': ['Skip setup', 'Пропустити налаштування'],
  'Шаг {step} из {total}': ['Step {step} of {total}', 'Крок {step} із {total}'],
  'Далее': ['Continue', 'Далі'],
  'Назад': ['Back', 'Назад'],
  'Проверьте данные': ['Check your dates', 'Перевірте дані'],
  'Срок на сегодня': ['Today’s pregnancy progress', 'Термін на сьогодні'],
  '{weeks} нед. и {days} дн.': ['{weeks} wk and {days} d', '{weeks} тиж. і {days} дн.'],
  '{number}-й триместр': ['Trimester {number}', '{number}-й триместр'],
  'Открыть дневник': ['Open my journal', 'Відкрити щоденник'],
  'Сохранение…': ['Saving…', 'Збереження…'],
  'Не удалось сохранить срок. Попробуйте ещё раз.': ['Could not save your dates. Try again.', 'Не вдалося зберегти термін. Спробуйте ще раз.'],
  'Дату можно изменить в настройках.': ['You can change your dates in Settings.', 'Дату можна змінити в налаштуваннях.'],
};

function t(source, values = {}) {
  const index = { en: 0, uk: 1 }[getLanguage()];
  const translation = translations[source]?.[index] ?? appText(source, values);
  return translation.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

function action(label, data, primary = false, type = 'button') {
  return `<button class="welcome-button${primary ? ' welcome-button--primary' : ''}" type="${type}" ${data}>${t(label)}</button>`;
}

function reviewStep(profile) {
  if (!profile.dueDate) {
    const methodLabel = profile.method === 'other' ? 'Другое' : 'Не знаю';
    return `
      ${heading(t('Проверьте данные'))}
      <div class="welcome-summary">
        <div><p>${t('Способ расчёта')}</p><strong>${t(methodLabel)}</strong>
          ${profile.detail ? `<p class="welcome-method-detail">${escapeHTML(profile.detail)}</p>` : ''}</div>
        <div><strong>${t('Срок пока не указан')}</strong></div>
      </div>
      <p>${t('Срок можно указать позже в настройках.')}</p>`;
  }
  const { weeks, days, trimester } = pregnancyAt(profile.dueDate);
  return `
    <h2 id="welcome-title" tabindex="-1">${t('Проверьте данные')}</h2>
    <div class="welcome-summary">
      <div><p>${t('Срок на сегодня')}</p><strong>${t('{weeks} нед. и {days} дн.', { weeks, days })}</strong>
        <p>${t('{number}-й триместр', { number: trimester })}</p></div>
      <div><p>${t('Предполагаемая дата родов')}</p>
        <strong><time datetime="${profile.dueDate}">${formatDate(profile.dueDate, undefined, getLocale())}</time></strong></div>
    </div>
    <p>${t('Дату можно изменить в настройках.')}</p>`;
}

const stories = [
  {
    ru: ['Пока это ваш секрет', 'Первая фотография теста, первое «кажется, получилось», первый разговор о будущем. Здесь можно сохранить даже то, что пока хочется оставить только для себя.'],
    en: ['A secret of your own', 'The first photo of a test. That first “I think it’s happening”. A conversation about the future. This is a place to keep even the moments you’re not ready to share.'],
    uk: ['Поки це ваша таємниця', 'Перше фото тесту, перше «здається, вийшло», перша розмова про майбутнє. Тут можна зберегти навіть те, що поки хочеться залишити тільки для себе.'],
  },
  {
    week: 16,
    ru: ['Авокадо с кулачками', 'К 16-й неделе малыш размером примерно с авокадо. Он уже может сжимать крошечные кулачки. Нажмите на рисунок и присмотритесь к пальчикам.'],
    en: ['An avocado with tiny fists', 'At 16 weeks your baby is about the size of an avocado and can already curl those little hands into fists. Tap the picture to look closer.'],
    uk: ['Авокадо з кулачками', 'На 16-му тижні малюк розміром приблизно з авокадо. Він уже може стискати крихітні кулачки. Торкніться малюнка й роздивіться пальчики.'],
  },
  {
    week: 40,
    ru: ['А каким будет ваш первый рассказ?', '«Ты впервые толкнулся, пока я слушала нашу песню». Или «Сегодня мы выбрали тебе имя». Начните с одной фразы, а со временем из записей и фотографий сложится история вашей встречи.'],
    en: ['What will your first story be?', '“You kicked while I was listening to our song.” Or “Today we picked your name.” Start with a sentence. Over time, your notes and photos will tell the story of waiting to meet.'],
    uk: ['Якою буде ваша перша історія?', '«Ти вперше штовхнувся, коли я слухала нашу пісню». Або «Сьогодні ми обрали тобі ім’я». Почніть з одного речення, і з часом записи й фото складуться в історію вашої зустрічі.'],
  },
];

function heading(text) {
  return `<h2 id="welcome-title" tabindex="-1">${text}</h2>`;
}

function storyCard(story) {
  const [title, copy] = story[getLanguage()];
  const art = story.week ? babyButton(story.week) : '<img src="./hero.webp" alt="" fetchpriority="high">';
  return `<div class="welcome-illustration">${art}</div>${heading(title)}<p>${copy}</p>`;
}

function choices(current, max) {
  return Array.from({length:max + 1}, (_, n) =>
    `<option value="${n}"${n === current ? ' selected' : ''}>${n}</option>`).join('');
}

function dateCard(draft) {
  const {method, dates, cycle, weeks, days} = draft;
  if (method === 'other') {
    return `${heading(t('Другое'))}<p>${t('Можете добавить заметку о том, как хотите указать срок.')}</p>
      <label>${t('Уточнение, по желанию')}
        <input name="detail" maxlength="160" value="${escapeHTML(draft.detail)}">
      </label>`;
  }
  if (method === 'term') {
    return `${heading(t('На какой вы неделе?'))}<p>${t('Выберите срок на сегодня. Дату родов мы рассчитаем автоматически.')}</p>
      <div class="term-fields"><label>${t('Полных недель')}<select name="weeks">${choices(weeks,42)}</select></label>
      <label>${t('Дней')}<select name="days">${choices(days,6)}</select></label></div>`;
  }
  const period = method === 'period';
  const label = t(period ? 'Первый день последних месячных' : 'Предполагаемая дата родов');
  return `${heading(label)}
    <input type="date" name="date" aria-label="${label}" value="${dates[method]}" min="${addDays(todayISO(),period ? -320 : -20)}" max="${period ? todayISO() : addDays(todayISO(),280)}" required>
    ${period ? `<label>${t('Длина цикла в днях')}<input type="number" name="cycle" inputmode="numeric" min="20" max="45" value="${escapeHTML(cycle)}" required></label>` : ''}`;
}

export function showWelcome(onComplete, existing) {
  const dialog = document.createElement('dialog');
  dialog.id = 'welcome-dialog';
  dialog.setAttribute('aria-labelledby', 'welcome-title');
  document.body.append(dialog);
  const draft = {name:existing?.name || '', method:existing?.method || 'due', detail:existing?.detail || '',
    dates:{due:existing?.dueDate || '', period:existing?.method === 'period' ? existing.date : ''},
    cycle:existing?.cycle || 28, weeks:0, days:0};
  const methods = [['due','ПДР определил врач'],['period','По последним месячным'],['term','Я знаю срок в неделях'],
    ['unknown','Не знаю'],['other','Другое']];
  const slides = ['intro','baby','journal','name','method','dates','review'];
  let step = 0;
  let profile;
  let success = false;

  function content(page) {
    if (step < stories.length) return storyCard(stories[step]);
    if (page === 'name') return `${heading(t('Давайте знакомиться'))}
      <p>${t('Однажды вы откроете дневник и вспомните, как всё начиналось. Какое имя вы хотите видеть в приветствии?')}</p>
      <label>${t('Как к вам обращаться')}<input name="name" autocomplete="given-name" maxlength="40" value="${escapeHTML(draft.name)}" placeholder="${t('Имя, по желанию')}"></label>`;
    if (page === 'method') return `${heading(t('С чего начнём отсчёт?'))}<p>${t('Если врач уже определил ПДР, укажите её.')}</p>
      <fieldset class="welcome-methods" aria-labelledby="welcome-title">
        ${methods.map(([key,label]) => `<label class="method-tile"><input type="radio" name="method" value="${key}"${draft.method === key ? ' checked' : ''}>${t(label)}</label>`).join('')}
      </fieldset>`;
    if (page === 'dates') return dateCard(draft);
    return reviewStep(profile);
  }

  function render(direction = 1) {
    const page = slides[step];
    dialog.lang = getLanguage();
    const options = languages.map(([code,label]) => `<option value="${code}" lang="${code}"${code === dialog.lang ? ' selected' : ''}>${label}</option>`).join('');
    const visibleSlides = draft.method === 'unknown' ? slides.filter((slide) => slide !== 'dates') : slides;
    const dots = visibleSlides.map((slide) => `<i class="${page === slide ? 'active' : ''}"></i>`).join('');
    dialog.innerHTML = `<section class="welcome-panel" data-slide="${page}">
      <header class="welcome-header">
        <span class="welcome-brand"><img src="./icons/icon.svg" width="32" height="32" alt="">${appName()}</span>
        <select id="welcome-language" aria-label="${t('Язык приложения')}">${options}</select>
      </header>
      <div class="slide-dots" role="img" aria-label="${t('Шаг {step} из {total}',{step:visibleSlides.indexOf(page)+1,total:visibleSlides.length})}">${dots}</div>
      <form class="welcome-form" id="welcome-form">
        <div class="welcome-content" style="--direction:${direction}">${content(page)}</div>
        <p class="welcome-error" role="alert" hidden></p>
        <div class="welcome-actions">
          ${step ? action('Назад','data-welcome-back') : ''}
          ${page === 'review' ? action('Открыть дневник','data-welcome-save',true,'submit') : action('Далее','data-welcome-next',true,'submit')}
        </div>
      </form>
      ${step < stories.length ? action('Пропустить рассказ','data-skip-story') : page === 'name' ? action('Пропустить настройку','data-welcome-skip') : ''}
    </section>`;
    dialog.scrollTop = 0;
    dialog.querySelector(direction ? '#welcome-title' : '#welcome-language').focus({preventScroll:true});
  }

  function setError(key) {
    const alert = dialog.querySelector('.welcome-error');
    alert.hidden = false;
    alert.textContent = t(key);
  }

  function move(next) {
    const direction = Math.sign(next-step);
    step = next;
    render(direction);
  }

  function moveBack() {
    const skipsDates = slides[step] === 'review' && draft.method === 'unknown';
    move(step - (skipsDates ? 2 : 1));
  }

  function undatedProfile(method, detail = '') {
    return { name: draft.name, method, detail, dueDate: '', date: '', cycle: 28 };
  }

  dialog.oninput = ({target}) => {
    const {name,value} = target;
    if (name === 'date') draft.dates[draft.method] = value;
    else if (name === 'weeks' || name === 'days') draft[name] = Number(value);
    else if (name) draft[name] = value;
  };
  dialog.onchange = ({target}) => {
    if (target.id !== 'welcome-language') return;
    const saved = setLanguage(target.value);
    render(0);
    if (!saved) setError('Не удалось сохранить выбор языка.');
  };
  dialog.onsubmit = event => {
    event.preventDefault();
    const form = event.target;
    const page = slides[step];
    if (page === 'review') {
      if (!onComplete(profile)) return setError('Не удалось сохранить срок. Попробуйте ещё раз.');
      success = true;
      dialog.close();
      return;
    }
    const fields = new FormData(form);
    if (page === 'name') draft.name = fields.get('name').trim();
    if (page === 'method') {
      draft.method = fields.get('method');
      if (draft.method === 'unknown') {
        profile = undatedProfile('unknown');
        return move(step + 2);
      }
    }
    if (page === 'dates') {
      if (draft.method === 'other') {
        draft.detail = fields.get('detail').trim();
        profile = undatedProfile('other', draft.detail);
        return move(step + 1);
      }
      const today = todayISO();
      const method = draft.method === 'period' ? 'period' : 'due';
      const cycle = method === 'period' ? Number(fields.get('cycle')) : 28;
      const date = draft.method === 'term'
        ? addDays(today,280 - Number(fields.get('weeks')) * 7 - Number(fields.get('days')))
        : fields.get('date');
      if (!Number.isFinite(dayNumber(date))) return setError('Введите дату.');
      const dueDate = method === 'period' ? dueFromPeriod(date,cycle) : date;
      if (dueDate < addDays(today,-20) || dueDate > addDays(today,280)) return setError('Проверьте указанную дату.');
      profile = { name:draft.name, method, date, cycle, dueDate };
    }
    move(step+1);
  };
  dialog.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-welcome-skip')) dialog.close();
    if (button.hasAttribute('data-skip-story')) move(stories.length);
    if (button.hasAttribute('data-welcome-back')) moveBack();
  };
  let touch;
  dialog.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 && !event.target.closest('input,select') ? event.touches[0] : null;
  }, {passive:true});
  dialog.addEventListener('touchend', event => {
    if (!touch || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX-touch.clientX;
    const dy = end.clientY-touch.clientY;
    touch = null;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy)*1.6) return;
    if (dx > 0 && step) moveBack();
    if (dx < 0 && slides[step] !== 'review') dialog.querySelector('form').requestSubmit();
  }, {passive:true});
  const closed = new Promise(resolve => {
    dialog.onclose = () => { dialog.remove(); resolve(success); };
  });
  render();
  dialog.showModal();
  return closed;
}
