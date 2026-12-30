import { addDays, dayNumber, dueFromPeriod, escapeHTML, formatDate, pregnancyAt, todayISO } from './core.mjs';
import { appName, getLanguage, getLocale, languages, setLanguage, t as appText } from './i18n.mjs';

const translations = {
  'Ваш дневник беременности': ['Your pregnancy journal', 'Ваш щоденник вагітності'],
  'Следите за сроком, отмечайте события и сохраняйте воспоминания о том, как проходит беременность.': [
    'Follow your pregnancy, keep track of appointments and save memories along the way.',
    'Стежте за терміном, відмічайте події й зберігайте спогади про те, як минає вагітність.',
  ],
  'Начать настройку': ['Set up my journal', 'Налаштувати щоденник'],
  'Пропустить настройку': ['Skip setup', 'Пропустити налаштування'],
  'Шаг {step} из {total}': ['Step {step} of {total}', 'Крок {step} із {total}'],
  'Укажите срок беременности': ['Set your pregnancy dates', 'Вкажіть термін вагітності'],
  'Выберите, от какой даты рассчитать срок. Имя можно оставить пустым.': [
    'Choose which date to use. You can leave your name blank.',
    'Виберіть, за якою датою порахувати термін. Ім’я можна не вказувати.',
  ],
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

function datesStep({ name, method, dates, cycle }) {
  const period = method === 'period';
  return `
    <h2 id="welcome-title" tabindex="-1">${t('Укажите срок беременности')}</h2>
    <p>${t('Выберите, от какой даты рассчитать срок. Имя можно оставить пустым.')}</p>
    <form class="welcome-form" id="welcome-form">
      <label>${t('Как к вам обращаться')}<input name="name" value="${escapeHTML(name)}" maxlength="40" autocomplete="given-name" placeholder="${t('Имя, по желанию')}"></label>
      <label>${t('Способ расчёта')}<select name="method">
        <option value="due"${period ? '' : ' selected'}>${t('ПДР определил врач')}</option>
        <option value="period"${period ? ' selected' : ''}>${t('По последним месячным')}</option>
      </select></label>
      <div class="welcome-date-fields">
        <label>${t(period ? 'Первый день последних месячных' : 'Предполагаемая дата родов')}
          <input type="date" name="date" value="${escapeHTML(dates[method])}" min="1900-01-01" max="${period ? todayISO() : addDays(todayISO(), 280)}" required></label>
        ${period ? `<label>${t('Длина цикла в днях')}<input type="number" name="cycle" inputmode="numeric" min="20" max="45" value="${escapeHTML(cycle)}" required></label>` : ''}
      </div>
      <div class="welcome-actions">${action('Назад', 'data-welcome-back')}${action('Далее', 'data-welcome-next', true, 'submit')}</div>
    </form>`;
}

function reviewStep(profile) {
  const { weeks, days, trimester } = pregnancyAt(profile.dueDate);
  return `
    <h2 id="welcome-title" tabindex="-1">${t('Проверьте данные')}</h2>
    <div class="welcome-summary">
      <div><p>${t('Срок на сегодня')}</p><strong>${t('{weeks} нед. и {days} дн.', { weeks, days })}</strong>
        <p>${t('{number}-й триместр', { number: trimester })}</p></div>
      <div><p>${t('Предполагаемая дата родов')}</p>
        <strong><time datetime="${profile.dueDate}">${formatDate(profile.dueDate, undefined, getLocale())}</time></strong></div>
    </div>
    <p>${t('Дату можно изменить в настройках.')}</p>
    <div class="welcome-actions">${action('Назад', 'data-welcome-back')}${action('Открыть дневник', 'data-welcome-save', true)}</div>`;
}

const introduction = () => `
  <div class="welcome-illustration"><img src="./hero.webp" alt="" width="420" height="490" fetchpriority="high"></div>
  <h2 id="welcome-title" tabindex="-1">${t('Ваш дневник беременности')}</h2>
  <p>${t('Следите за сроком, отмечайте события и сохраняйте воспоминания о том, как проходит беременность.')}</p>
  <div class="welcome-actions welcome-actions--intro">
    ${action('Пропустить настройку', 'data-welcome-skip')}${action('Начать настройку', 'data-welcome-next', true)}
  </div>`;

export function showWelcome(onComplete) {
  const dialog = document.createElement('dialog');
  dialog.id = 'welcome-dialog';
  dialog.setAttribute('aria-labelledby', 'welcome-title');
  document.body.append(dialog);
  const draft = { name: '', method: 'due', dates: { due: '', period: '' }, cycle: '28' };
  let step = 0;
  let profile = null;
  let success = false;
  let saving = false;
  let error = '';

  function rememberInputs(form) {
    if (!form) return;
    draft.name = form.elements.name.value;
    draft.dates[draft.method] = form.elements.date.value;
    if (form.elements.cycle) draft.cycle = form.elements.cycle.value;
    draft.method = form.elements.method.value;
  }

  function render(focus = '#welcome-title') {
    dialog.lang = getLanguage();
    const options = languages.map(([code, label]) => `<option value="${code}" lang="${code}"${dialog.lang === code ? ' selected' : ''}>${label}</option>`).join('');
    const contents = step === 0 ? introduction() : step === 1 ? datesStep(draft) : reviewStep(profile);
    dialog.innerHTML = `<section class="welcome-panel">
      <header class="welcome-header">
        <span class="welcome-brand"><img src="./icons/icon.svg" width="32" height="32" alt="">${escapeHTML(appName())}</span>
        <select id="welcome-language" aria-label="${t('Язык приложения')}">${options}</select>
      </header>
      <progress class="welcome-progress" value="${step + 1}" max="3" aria-label="${t('Шаг {step} из {total}', { step: step + 1, total: 3 })}"></progress>
      <div class="welcome-content">${contents}
        <p class="welcome-error" role="alert"${error ? '' : ' hidden'}>${error ? t(error) : ''}</p>
      </div>
    </section>`;
    dialog.scrollTop = 0;
    dialog.querySelector(focus)?.focus({ preventScroll: true });
  }

  function setError(key) {
    error = key;
    const alert = dialog.querySelector('.welcome-error');
    alert.hidden = false;
    alert.textContent = t(key);
    alert.scrollIntoView({ block: 'nearest' });
  }

  dialog.addEventListener('change', (event) => {
    if (event.target.id === 'welcome-language') {
      rememberInputs(dialog.querySelector('#welcome-form'));
      const saved = setLanguage(event.target.value);
      if (!saved) error = 'Не удалось сохранить выбор языка.';
      else if (error === 'Не удалось сохранить выбор языка.') error = '';
      render('#welcome-language');
    } else if (event.target.name === 'method') {
      rememberInputs(event.target.form);
      error = '';
      render('select[name="method"]');
    }
  });

  dialog.addEventListener('submit', (event) => {
    event.preventDefault();
    rememberInputs(event.target);
    const { method, dates } = draft;
    const date = dates[method];
    const cycle = method === 'period' ? Number(draft.cycle) : 28;
    if (!Number.isFinite(dayNumber(date))) return setError('Введите дату.');
    if (method === 'period' && (!Number.isInteger(cycle) || cycle < 20 || cycle > 45)) return setError('Укажите длину цикла от 20 до 45 дней.');
    const today = todayISO();
    const dueDate = method === 'period' ? dueFromPeriod(date, cycle) : date;
    if (date < '1900-01-01' || dueDate > addDays(today, 280) || (method === 'period' && date > today)) {
      return setError('Проверьте указанную дату.');
    }
    profile = { name: draft.name.trim(), method, date, cycle, dueDate };
    step = 2;
    error = '';
    render();
  });

  dialog.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button || saving) return;
    if (button.hasAttribute('data-welcome-skip')) {
      dialog.close();
    } else if (button.hasAttribute('data-welcome-next') && step === 0) {
      step = 1;
      error = '';
      render();
    } else if (button.hasAttribute('data-welcome-back')) {
      step -= 1;
      error = '';
      render();
    } else if (button.hasAttribute('data-welcome-save')) {
      saving = true;
      const language = dialog.querySelector('#welcome-language');
      const back = dialog.querySelector('[data-welcome-back]');
      for (const control of [button, language, back]) control.disabled = true;
      button.textContent = t('Сохранение…');
      try {
        success = (await onComplete(profile)) === true;
      } catch {
        success = false;
      }
      if (success) {
        dialog.close();
      } else {
        saving = false;
        for (const control of [button, language, back]) control.disabled = false;
        button.textContent = t('Открыть дневник');
        setError('Не удалось сохранить срок. Попробуйте ещё раз.');
      }
    }
  });

  dialog.addEventListener('cancel', (event) => {
    if (saving) event.preventDefault();
  });
  const closed = new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(success);
    }, { once: true });
  });
  render();
  dialog.showModal();
  dialog.querySelector('#welcome-title').focus({ preventScroll: true });
  return closed;
}
