import { dayNumber, escapeHTML as esc, formatDate, todayISO } from './core.mjs';
import { getLanguage, getLocale } from './i18n.mjs';
import { addPhoto, isJournalPhotoSource, photoLimits, readPhotoAlbum, removePhoto } from './photos.mjs';

export { isJournalPhotoSource };
export const extraLimits = { ...photoLimits, caption: 240, plan: 1800, bagTitle: 100, bagCount: 100 };
export const birthPlanFields = ['preferences', 'support', 'contacts', 'notes'];
export const hospitalBagGroups = ['documents', 'parent', 'baby', 'discharge'];

const bagPresets = {
  'hospital-documents': ['documents', 'Документы для роддома'],
  'hospital-paperwork': ['documents', 'Документы по беременности'],
  'parent-clothes': ['parent', 'Удобная одежда и тапочки'],
  'parent-toiletries': ['parent', 'Средства гигиены'],
  'parent-charger': ['parent', 'Телефон и зарядка'],
  'baby-clothes': ['baby', 'Одежда для малыша'],
  'baby-nappies': ['baby', 'Подгузники'],
  'discharge-clothes': ['discharge', 'Одежда на выписку'],
};

const translations = {
  '← Инструменты': ['← Tools', '← Інструменти'],
  'Фотоальбом': ['Photo journal', 'Фотоальбом'],
  'Сохраняйте фотографии и подписи о важных для вас моментах.': [
    'Save photos and captions from moments that matter to you.',
    'Зберігайте фотографії й підписи про важливі для вас миті.',
  ],
  'Добавить фото': ['Add photo', 'Додати фото'],
  'Выбрать фото': ['Choose a photo', 'Обрати фото'],
  'Подпись': ['Caption', 'Підпис'],
  'Дата': ['Date', 'Дата'],
  'Ваши фотографии': ['Your photos', 'Ваші фотографії'],
  'Здесь появятся добавленные фотографии.': ['Your photos will appear here.', 'Тут з’являться додані фотографії.'],
  'Фото из дневника': ['Journal photo', 'Фото зі щоденника'],
  'Открыть фото': ['Open photo', 'Відкрити фото'],
  'Закрыть': ['Close', 'Закрити'],
  '{count} из {max} фото': ['{count} of {max} photos', '{count} із {max} фото'],
  'Сохраняем фото…': ['Saving photo…', 'Зберігаємо фото…'],
  'Фото сохранено.': ['Photo saved.', 'Фото збережено.'],
  'Удалить фото?': ['Delete this photo?', 'Видалити це фото?'],
  'Фото удалено.': ['Photo deleted.', 'Фото видалено.'],
  'Не удалось удалить фото.': ['Could not delete the photo.', 'Не вдалося видалити фото.'],
  'Альбом заполнен. Удалите фото, чтобы добавить новое.': [
    'The album is full. Delete a photo to add a new one.',
    'Альбом заповнений. Видаліть фото, щоб додати нове.',
  ],
  'Не удалось сохранить фото. Попробуйте выбрать другой снимок или освободить место на устройстве.': [
    'Could not save your photo. Try a different picture or free up space on your device.',
    'Не вдалося зберегти фото. Спробуйте вибрати інший знімок або звільнити місце на пристрої.',
  ],
  'Не удалось открыть фото. Попробуйте файл JPEG или PNG.': [
    'Could not open this photo. Try a JPEG or PNG file.',
    'Не вдалося відкрити фото. Спробуйте файл JPEG або PNG.',
  ],
  'Проверьте указанную дату.': ['Check the date you entered.', 'Перевірте вказану дату.'],
  'План родов': ['Birth plan', 'План пологів'],
  'Запишите пожелания и вопросы, которые хотите обсудить с командой роддома.': [
    'Write down preferences and questions to discuss with your maternity team.',
    'Запишіть побажання й запитання, які хочете обговорити з командою пологового відділення.',
  ],
  'Мои пожелания': ['My preferences', 'Мої побажання'],
  'Кто будет рядом': ['Who will support me', 'Хто буде поруч'],
  'Контакты': ['Contacts', 'Контакти'],
  'Вопросы и заметки': ['Questions and notes', 'Запитання й нотатки'],
  'Сохранить план': ['Save birth plan', 'Зберегти план'],
  'План сохранён.': ['Birth plan saved.', 'План збережено.'],
  'Сумка в роддом': ['Hospital bag', 'Сумка до пологового'],
  'Составьте свой список и отмечайте собранные вещи.': [
    'Build your list and check off items as you pack.',
    'Складіть свій список і відмічайте зібрані речі.',
  ],
  'Документы': ['Documents', 'Документи'],
  'Для себя': ['For me', 'Для себе'],
  'Для малыша': ['For baby', 'Для малюка'],
  'На выписку': ['Going home', 'На виписку'],
  'Документы для роддома': ['Hospital paperwork', 'Документи для пологового'],
  'Документы по беременности': ['Pregnancy records', 'Документи щодо вагітності'],
  'Удобная одежда и тапочки': ['Comfortable clothes and slippers', 'Зручний одяг і капці'],
  'Средства гигиены': ['Toiletries', 'Засоби гігієни'],
  'Телефон и зарядка': ['Phone and charger', 'Телефон і зарядний пристрій'],
  'Одежда для малыша': ['Baby clothes', 'Одяг для малюка'],
  'Подгузники': ['Nappies', 'Підгузки'],
  'Одежда на выписку': ['Going-home clothes', 'Одяг на виписку'],
  'Здесь пока нет вещей.': ['No items in this group yet.', 'У цій групі поки немає речей.'],
  'Собрано {done} из {total}': ['{done} of {total} packed', 'Зібрано {done} із {total}'],
  'Добавить вещь': ['Add item', 'Додати річ'],
  'Название вещи': ['Item name', 'Назва речі'],
  'Категория': ['Category', 'Категорія'],
  'Изменить': ['Edit', 'Редагувати'],
  'Удалить': ['Delete', 'Видалити'],
  'Сохранить': ['Save', 'Зберегти'],
  'Отмена': ['Cancel', 'Скасувати'],
  'Список заполнен. Удалите вещь, чтобы добавить новую.': [
    'The list is full. Delete an item to add a new one.',
    'Список заповнений. Видаліть річ, щоб додати нову.',
  ],
};

const fieldLabels = ['Мои пожелания', 'Кто будет рядом', 'Контакты', 'Вопросы и заметки'];
const groupLabels = ['Документы', 'Для себя', 'Для малыша', 'На выписку'];
const t = (source, values = {}) => {
  const index = { en: 0, uk: 1 }[getLanguage()];
  return (translations[source]?.[index] ?? source).replace(/\{(\w+)\}/g, (_, key) => values[key]);
};
const label = (item) => item.title || t(Object.hasOwn(bagPresets, item.id) ? bagPresets[item.id][1] : 'Название вещи');

export function createExtraState() {
  return {
    photos: [],
    birthPlan: Object.fromEntries(birthPlanFields.map((field) => [field, ''])),
    bag: Object.entries(bagPresets).map(([id, [group]]) => ({ id, group, title: '', done: false })),
  };
}

function page(title, copy, content) {
  return `<section class="feature-page" aria-label="${t(title)}">
    <header class="feature-heading"><a class="text-link" href="#tools">${t('← Инструменты')}</a>
    <h1>${t(title)}</h1><p class="feature-copy">${t(copy)}</p></header>${content}
  </section>`;
}

function renderAlbum({ photos }) {
  const cards = photos.filter(({ src, date }) => (src.startsWith('blob:') || isJournalPhotoSource(src)) && Number.isFinite(dayNumber(date)))
    .sort((a, b) => b.date.localeCompare(a.date)).map(({ id, date, src, caption }) => {
    const formatted = formatDate(date, undefined, getLocale());
    return `<li><figure class="extra-photo">
      <button type="button" class="extra-photo-open" data-open-photo="${esc(id)}" aria-label="${esc(`${t('Открыть фото')} · ${caption || formatted}`)}">
        <img class="extra-photo-image" src="${esc(src)}" alt="" loading="lazy">
      </button>
      <figcaption class="extra-photo-meta"><time datetime="${esc(date)}">${formatted}</time>
        ${caption ? `<p>${esc(caption)}</p>` : ''}
        <button type="button" class="feature-btn feature-btn--secondary" data-delete-photo="${esc(id)}" aria-label="${esc(`${t('Удалить')} · ${caption || formatted}`)}">${t('Удалить')}</button>
      </figcaption>
    </figure></li>`;
  }).join('');
  return page('Фотоальбом', 'Сохраняйте фотографии и подписи о важных для вас моментах.', `
    <section class="feature-card"><form class="feature-form" data-photo-form>
      <label>${t('Выбрать фото')}<input name="photo" type="file" accept="image/*" required></label>
      <label>${t('Дата')}<input name="date" type="date" value="${todayISO()}" required></label>
      <label>${t('Подпись')}<input name="caption" maxlength="${extraLimits.caption}"></label>
      <button type="submit" class="feature-btn">${t('Добавить фото')}</button>
    </form></section>
    <section class="feature-card"><h2>${t('Ваши фотографии')}</h2>
      <p class="feature-copy">${t('{count} из {max} фото', { count: photos.length, max: extraLimits.photoCount })}</p>
      ${cards ? `<ul class="extra-photo-grid">${cards}</ul>` : `<p class="feature-copy">${t('Здесь появятся добавленные фотографии.')}</p>`}
    </section>
    <dialog class="extra-photo-viewer" aria-label="${t('Фото из дневника')}"><form method="dialog">
      <button class="feature-btn feature-btn--secondary" type="submit">${t('Закрыть')}</button>
    </form><img alt=""></dialog>`);
}

function renderPlan({ birthPlan }) {
  const fields = birthPlanFields.map((field, index) => `<label>${t(fieldLabels[index])}
    <textarea name="${field}" rows="3" maxlength="${extraLimits.plan}">${esc(birthPlan[field])}</textarea>
  </label>`).join('');
  return page('План родов', 'Запишите пожелания и вопросы, которые хотите обсудить с командой роддома.',
    `<section class="feature-card"><form class="feature-form" data-plan-form>
      ${fields}<button type="submit" class="feature-btn">${t('Сохранить план')}</button>
    </form></section>`);
}

function renderBag({ bag }) {
  const options = hospitalBagGroups.map((group, index) => `<option value="${group}">${t(groupLabels[index])}</option>`).join('');
  const groups = hospitalBagGroups.map((group, index) => {
    const rows = bag.filter((item) => item.group === group).map((item) => {
      const { id, done } = item;
      const title = esc(label(item));
      return `<li class="extra-bag-item"><label><input type="checkbox" data-bag-check="${esc(id)}" ${done ? 'checked' : ''}><span>${title}</span></label>
        <span class="extra-bag-actions">
          <button type="button" class="feature-btn feature-btn--secondary" data-bag-edit="${esc(id)}" aria-label="${t('Изменить')} · ${title}">${t('Изменить')}</button>
          <button type="button" class="feature-btn feature-btn--secondary" data-bag-delete="${esc(id)}" aria-label="${t('Удалить')} · ${title}">${t('Удалить')}</button>
        </span></li>`;
    }).join('');
    return `<section class="feature-card extra-bag-group"><h2>${t(groupLabels[index])}</h2>
      ${rows ? `<ul class="extra-bag-list">${rows}</ul>` : `<p class="feature-copy">${t('Здесь пока нет вещей.')}</p>`}</section>`;
  }).join('');
  return page('Сумка в роддом', 'Составьте свой список и отмечайте собранные вещи.', `
    <section class="feature-card">
      <p class="feature-copy" data-bag-progress>${t('Собрано {done} из {total}', { done: bag.filter(({ done }) => done).length, total: bag.length })}</p>
      <form class="feature-form" data-bag-form>
        <label>${t('Название вещи')}<input name="title" maxlength="${extraLimits.bagTitle}" required></label>
        <label>${t('Категория')}<select name="group">${options}</select></label>
        <div class="extra-bag-actions"><button type="submit" class="feature-btn">${t('Добавить вещь')}</button>
          <button type="button" class="feature-btn feature-btn--secondary" data-bag-cancel hidden>${t('Отмена')}</button></div>
      </form>
    </section><div class="extra-bag-groups">${groups}</div>`);
}

async function encodePhoto(file) {
  if (!file || file.size > 30_000_000 || /svg/i.test(file.type)) throw new Error('Unsupported image');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    if (blob?.type !== 'image/jpeg') throw new Error('Image encoding failed');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function persist(state, key, value, save) {
  const previous = state[key];
  state[key] = value;
  if (save()) return true;
  state[key] = previous;
  return false;
}

function bindAlbum(root, state, save, refresh, message) {
  const form = root.querySelector('[data-photo-form]');
  const submit = form.querySelector('button[type="submit"]');
  const full = () => message(t('Альбом заполнен. Удалите фото, чтобы добавить новое.'));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const data = new FormData(form);
    const date = data.get('date');
    if (!Number.isFinite(dayNumber(date))) return message(t('Проверьте указанную дату.'));
    if (state.photos.length >= extraLimits.photoCount) return full();

    submit.disabled = true;
    submit.textContent = t('Сохраняем фото…');
    try {
      const blob = await encodePhoto(data.get('photo')).catch(() => null);
      if (!form.isConnected) return;
      if (!blob) return message(t('Не удалось открыть фото. Попробуйте файл JPEG или PNG.'));
      await addPhoto({ id: crypto.randomUUID(), date, caption: data.get('caption').trim(), blob });
      state.photos = await readPhotoAlbum();
      refresh();
      message(t('Фото сохранено.'));
    } catch (error) {
      if (error.name === 'AlbumLimit') full();
      else message(t('Не удалось сохранить фото. Попробуйте выбрать другой снимок или освободить место на устройстве.'));
    } finally {
      submit.disabled = false;
      submit.textContent = t('Добавить фото');
    }
  });
  root.querySelectorAll('[data-delete-photo]').forEach((button) => button.addEventListener('click', async () => {
    if (!confirm(t('Удалить фото?'))) return;
    button.disabled = true;
    try {
      await removePhoto(button.dataset.deletePhoto);
      state.photos = await readPhotoAlbum();
      refresh();
      message(t('Фото удалено.'));
    } catch {
      message(t('Не удалось удалить фото.'));
      button.disabled = false;
    }
  }));
  const viewer = root.querySelector('.extra-photo-viewer');
  const preview = viewer.querySelector('img');
  root.querySelectorAll('[data-open-photo]').forEach((button) => button.addEventListener('click', () => {
    const photo = state.photos.find(({ id }) => id === button.dataset.openPhoto);
    preview.src = photo.src;
    preview.alt = photo.caption || t('Фото из дневника');
    viewer.showModal();
  }));
  viewer.addEventListener('close', () => preview.removeAttribute('src'));
}

function bindPlan(root, state, save, refresh, message) {
  root.querySelector('[data-plan-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const plan = Object.fromEntries(birthPlanFields.map((field) => [field, data.get(field).trim()]));
    if (persist(state, 'birthPlan', plan, save)) message(t('План сохранён.'));
  });
}

function bindBag(root, state, save, refresh, message) {
  const form = root.querySelector('[data-bag-form]');
  const submit = form.querySelector('button[type="submit"]');
  const cancel = form.querySelector('[data-bag-cancel]');
  const titleField = form.elements.namedItem('title');
  const groupField = form.elements.namedItem('group');
  let editing = null;
  const updateProgress = (bag) => {
    root.querySelector('[data-bag-progress]').textContent = t('Собрано {done} из {total}', {
      done: bag.filter(({ done }) => done).length, total: bag.length,
    });
  };

  function setEditing(item) {
    editing = item;
    titleField.value = item ? label(item) : '';
    groupField.value = item?.group ?? hospitalBagGroups[0];
    titleField.setCustomValidity('');
    submit.textContent = t(item ? 'Сохранить' : 'Добавить вещь');
    cancel.hidden = !item;
    titleField.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = titleField.value.trim();
    if (!title) {
      titleField.setCustomValidity(t('Название вещи'));
      return titleField.reportValidity();
    }
    if (!editing && state.bag.length >= extraLimits.bagCount) return message(t('Список заполнен. Удалите вещь, чтобы добавить новую.'));
    const group = groupField.value;
    const item = editing
      ? { ...state.bag.find(({ id }) => id === editing.id), group, title: title === label(editing) ? editing.title : title }
      : { id: crypto.randomUUID(), group, title, done: false };
    const bag = editing ? state.bag.map((entry) => entry.id === item.id ? item : entry) : [...state.bag, item];
    if (persist(state, 'bag', bag, save)) refresh();
  });
  titleField.addEventListener('input', () => titleField.setCustomValidity(''));
  cancel.addEventListener('click', () => setEditing(null));

  root.querySelector('.extra-bag-groups').addEventListener('change', ({ target }) => {
    if (!target.matches('[data-bag-check]')) return;
    const bag = state.bag.map((item) => item.id === target.dataset.bagCheck ? { ...item, done: target.checked } : item);
    if (!persist(state, 'bag', bag, save)) {
      target.checked = !target.checked;
      return;
    }
    updateProgress(bag);
  });
  root.querySelector('.extra-bag-groups').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.bagEdit) setEditing(state.bag.find(({ id }) => id === button.dataset.bagEdit));
    if (button.dataset.bagDelete) {
      const bag = state.bag.filter(({ id }) => id !== button.dataset.bagDelete);
      if (!persist(state, 'bag', bag, save)) return;
      if (editing?.id === button.dataset.bagDelete) {
        refresh();
      } else {
        const group = button.closest('ul');
        button.closest('li').remove();
        if (!group.children.length) {
          const empty = document.createElement('p');
          empty.className = 'feature-copy';
          empty.textContent = t('Здесь пока нет вещей.');
          group.replaceWith(empty);
        }
        updateProgress(bag);
      }
    }
  });
}

export function renderExtra(tab, state) {
  return { album: renderAlbum, birthplan: renderPlan, bag: renderBag }[tab](state);
}

export function bindExtra(tab, root, state, save, refresh, message) {
  ({ album: bindAlbum, birthplan: bindPlan, bag: bindBag }[tab])(root, state, save, refresh, message);
}
