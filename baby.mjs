import { getMilestone } from './development.mjs';
import { getMother } from './mother.mjs';
import { getGrowth } from './growth.mjs';
import { getLanguage, t } from './i18n.mjs';
import { escapeHTML as esc } from './core.mjs';
import { early } from './early.mjs';
import { middle } from './middle.mjs';
import { late } from './late.mjs';
import { getGuidance } from './guidance.mjs';

const weeklyStories = { ...early, ...middle, ...late };
const styleKey = 'ryadom-baby-illustration';
const artText = {
  ru: ['Вид иллюстрации', 'Цветная', 'Стиль УЗИ', 'Иллюстрация в стиле УЗИ · без масштаба', 'Открыть иллюстрацию'],
  en: ['Illustration style', 'Colour', 'Ultrasound style', 'Ultrasound-style illustration · not to scale', 'Open illustration'],
  uk: ['Вигляд ілюстрації', 'Кольорова', 'Стиль УЗД', 'Ілюстрація в стилі УЗД · без масштабу', 'Відкрити ілюстрацію'],
};
let imageStyle = 'colour';
try {
  if (globalThis.localStorage?.getItem(styleKey) === 'ultrasound') imageStyle = 'ultrasound';
} catch {
  // The style remains available for the current session.
}

function sourceFor(week) {
  return `./${imageStyle === 'ultrasound' ? 'ultrasound' : 'baby'}/${week}.webp`;
}

function caption() {
  return imageStyle === 'ultrasound' ? artText[getLanguage()][3] : t('Иллюстрация без масштаба');
}

function imageAlt(week) {
  return imageStyle === 'ultrasound'
    ? `${artText[getLanguage()][2]} · ${t('Неделя {week}', {week})}`
    : t('Иллюстрация развития на сроке {week} нед.', {week});
}

function stylePicker() {
  const [label, colour, ultrasound] = artText[getLanguage()];
  return `<select class="baby-style" data-baby-style aria-label="${label}">
    <option value="colour"${imageStyle === 'colour' ? ' selected' : ''}>${colour}</option>
    <option value="ultrasound"${imageStyle === 'ultrasound' ? ' selected' : ''}>${ultrasound}</option>
  </select>`;
}

function showIllustration(image, week) {
  image.dataset.babyImage = week;
  image.dataset.artStyle = imageStyle;
  image.alt = imageAlt(week);
  image.src = sourceFor(week);
  const button = image.closest('.baby-open');
  if (button) button.setAttribute('aria-label', `${artText[getLanguage()][4]} · ${image.alt}`);
}

globalThis.document?.addEventListener('change', ({target}) => {
  if (!target.matches('[data-baby-style]')) return;
  imageStyle = target.value;
  try { localStorage.setItem(styleKey, imageStyle); } catch { /* Keep the session choice. */ }
  document.querySelectorAll('[data-baby-style]').forEach((picker) => { picker.value = imageStyle; });
  document.querySelectorAll('[data-baby-image]').forEach((image) => showIllustration(image, image.dataset.babyImage));
  document.querySelectorAll('[data-baby-caption]').forEach((node) => { node.textContent = caption(); });
});

function measurement(label, value) {
  return `<div><dt>${t(label)}</dt><dd>${esc(value)}</dd></div>`;
}

function weekStory(week, mother) {
  const story = weeklyStories[week];
  const sections = [];
  if (story) {
    const [development, ability] = story[getLanguage()];
    sections.push(['Что развивается', development], [week < 10 ? 'Что уже происходит' : 'Что уже умеет малыш', ability]);
  }
  sections.push(['Что происходит с мамой', mother.text]);
  return `<div class="week-story" data-story-week="${week}">
    ${sections.map(([label, text], index) => `<section class="${index === sections.length - 1 ? 'mother' : 'baby-change'}">
      <h2>${t(label)}</h2><p>${esc(text)}</p>
    </section>`).join('')}
  </div>`;
}

export function babyCard(number, summary = '') {
  const language = getLanguage();
  const milestone = getMilestone(number, language);
  const growth = getGrowth(number, language);
  const mother = getMother(number, language);
  const length = growth.length || (milestone?.week === number ? milestone.length : '');
  const comparison = milestone?.week === number
    ? `<div class="fruit-caption"><img src="./food/${number}.webp" width="56" height="56" alt=""><span><small>${t('Размер примерно как')}</small>${esc(milestone.comparison)}</span></div>`
    : '';
  const image = number >= 3
    ? `<figure class="baby-art">${babyButton(number)}<figcaption data-baby-caption>${caption()}</figcaption>${stylePicker()}</figure>`
    : '';
  const early = number < 3 ? `<p>${t('Срок отсчитывают от первого дня последних месячных. Первые две недели обычно приходятся на время до зачатия.')}</p>` : '';
  const measures = number >= 3 ? `<dl class="baby-stats comparison">
    ${measurement('Длина', length || t('Пока нет данных'))}
    ${measurement('Вес', growth.weight)}
  </dl>` : '';
  const guidance = getGuidance(number, language);
  const tip = `<details><summary>${t('Совет на этот срок')}</summary>
    <h3>${t('Что бывает на этом сроке')}</h3><p>${esc(guidance.typical)}</p>
    <h3>${t('Выделения')}</h3><p>${esc(guidance.discharge)}</p>
    <h3>${t('Когда обращаться за помощью')}</h3><p>${esc(guidance.attention)}</p>
    ${milestone?.week === number ? '<p>' + esc(milestone.tip) + '</p>' : ''}
    </details>
    <details><summary>${t('Совет для папы')}</summary><p>${esc(guidance.dad)}</p></details>`;
  if (summary) {
    return `<section class="development nest">
      <div class="nest-head">${summary}</div>
      <div class="nest-art">${image || early}</div>
      ${comparison}
      ${measures}
      <a class="explore" href="#weeks">${t('Развитие по неделям')} <span>→</span></a>
    </section>
    <div class="insights">
      <details class="mother" open><summary>${t('Что происходит с мамой')}</summary><p>${esc(mother.text)}</p></details>
      ${tip}
    </div>`;
  }
  return `<section class="panel development baby-card">
    <div class="baby-summary">${image}<div>
      <span class="overline">${t('Неделя {week} · ориентировочно', {week:number})}</span>
      ${early}${comparison}${measures}
    </div></div>
    ${weekStory(number, mother)}<div class="insights">${tip}</div>
  </section>`;
}

export function babyButton(week) {
  const alt = imageAlt(week);
  return `<button class="baby-open" data-stage="${week}" type="button" aria-haspopup="dialog" aria-label="${artText[getLanguage()][4]} · ${alt}">
    <img width="400" height="400" data-baby-image="${week}" data-art-style="${imageStyle}" src="${sourceFor(week)}" alt="${alt}"></button>`;
}

export function openPortrait(button) {
  const dialog = document.createElement('dialog');
  let week = Number(button.dataset.stage);
  dialog.className = 'portrait';
  dialog.setAttribute('aria-label', t('Развитие малыша'));
  dialog.innerHTML = `<header><strong>${t('Развитие малыша')}</strong><button class="icon-button" autofocus aria-label="${t('Закрыть')}">×</button></header>
    <div class="portrait-scroll">
    <div class="portrait-style">${stylePicker()}<p data-baby-caption>${caption()}</p></div>
    <div class="portrait-frame"><img draggable="false" alt=""></div>
    <div class="stage-bar">
      <button class="icon-button" aria-label="${t('Предыдущая неделя')}">‹</button>
      <div aria-live="polite"><strong></strong><small></small></div>
      <button class="icon-button" aria-label="${t('Следующая неделя')}">›</button>
    </div>
    <input type="range" min="3" max="42" aria-label="${t('Выбрать неделю')}">
    <article class="portrait-story"></article>
    </div>
    <footer><button class="play-growth">${t('Смотреть рост')}</button></footer>`;
  const frame = dialog.querySelector('.portrait-frame');
  const scroll = dialog.querySelector('.portrait-scroll');
  const story = dialog.querySelector('.portrait-story');
  const [close, prev, next, play] = dialog.querySelectorAll('button');
  const slider = dialog.querySelector('input');
  const image = frame.firstElementChild;
  let playback;
  let pausedAt;
  function pause() {
    if (!playback) return;
    clearInterval(playback);
    playback = null;
    pausedAt = week;
    play.textContent = t('Смотреть рост');
  }
  play.onclick = () => {
    if (playback) return pause();
    showWeek(week === pausedAt && week < 42 ? week : 3);
    play.textContent = t('Пауза');
    playback = setInterval(() => {
      showWeek(week + 1);
      if (week === 42) pause();
    }, 850);
  };
  dialog.addEventListener('pointerdown', event => {
    if (event.target !== play) pause();
  });
  dialog.addEventListener('keydown', event => {
    if (event.target !== play) pause();
  });
  function showWeek(value) {
    week = Math.max(3, Math.min(42, value));
    const language = getLanguage();
    const growth = getGrowth(week, language);
    const length = growth.length || getMilestone(week, language)?.length;
    showIllustration(image, week);
    dialog.querySelector('.stage-bar strong').textContent = t('Неделя {week}', {week});
    dialog.querySelector('.stage-bar small').textContent = [length?.split(' · ')[0], week >= 8 ? growth.weight : ''].filter(Boolean).join(' · ') || t('Иллюстрация без масштаба');
    story.innerHTML = weekStory(week, getMother(week, language));
    scroll.scrollTop = 0;
    slider.value = week;
    prev.disabled = week === 3;
    next.disabled = week === 42;
  }
  prev.onclick = () => showWeek(week-1);
  next.onclick = () => showWeek(week+1);
  slider.oninput = () => showWeek(slider.valueAsNumber);
  dialog.onkeydown = event => {
    if (event.target === slider || event.target.matches('select') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showWeek(week + (event.key === 'ArrowLeft' ? -1 : 1));
  };
  let start;
  scroll.addEventListener('touchstart', event => {
    const control = event.target.closest('input,button,select,a');
    start = !control && event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  scroll.addEventListener('touchcancel', () => { start = null; });
  scroll.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 38 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
    event.preventDefault();
    showWeek(week + (dx < 0 ? 1 : -1));
  }, {passive:false});
  close.onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    pause();
    dialog.remove();
  }, {once:true});
  document.body.append(dialog);
  dialog.showModal();
  showWeek(week);
}
