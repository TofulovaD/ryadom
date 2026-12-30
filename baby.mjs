import { getMilestone } from './development.mjs';
import { getMother } from './mother.mjs';
import { getGrowth } from './growth.mjs';
import { getLanguage, t } from './i18n.mjs';
import { escapeHTML as esc } from './core.mjs';
import { early } from './early.mjs';
import { middle } from './middle.mjs';
import { late } from './late.mjs';

const weeklyStories = { ...early, ...middle, ...late };

function source(url, label) {
  return url ? `<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t(label)} ↗</a>` : '';
}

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
    <div class="development-sources">${source(story?.source, 'Развитие малыша')}${source(story?.movementSource, 'Шевеления')}${source(mother.source, 'Самочувствие')}</div>
  </div>`;
}

export function babyCard(number, summary = '') {
  const language = getLanguage();
  const milestone = getMilestone(number, language);
  const growth = getGrowth(number, language);
  const mother = getMother(number, language);
  const length = growth.length || (milestone?.week === number ? milestone.length : '');
  const comparison = milestone?.week === number
    ? `<div class="fruit-caption"><span aria-hidden="true">${milestone.emoji}</span> ${esc(milestone.comparison)}</div>`
    : '';
  const image = number >= 3
    ? `<figure class="baby-art">${babyButton(number)}<figcaption>${t('Иллюстрация без масштаба')}</figcaption></figure>`
    : '';
  const early = number < 3 ? `<p>${t('Срок отсчитывают от первого дня последних месячных. Первые две недели обычно приходятся на время до зачатия.')}</p>` : '';
  const measures = number >= 3 ? `<dl class="baby-stats comparison">
    ${measurement('Длина', length || t('Пока нет данных'))}
    ${measurement('Вес', growth.weight)}
  </dl>` : '';
  const sources = [
    source(growth.lengthSource || milestone?.source, 'Длина'),
    number >= 3 ? source(growth.source, 'Вес') : '',
  ].join('');
  const tip = milestone?.week === number
    ? `<div class="development-tip"><strong>${t('Совет на этот срок')}</strong><p>${esc(milestone.tip)}</p>${source(milestone.tipSource, 'Совет')}</div>` : '';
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
      ${tip ? `<details><summary>${t('Совет на этот срок')}</summary><p>${esc(milestone.tip)}</p>${source(milestone.tipSource, 'Совет')}</details>` : ''}
    </div>`;
  }
  return `<section class="panel development baby-card">
    <div class="baby-summary">${image}<div>
      <span class="overline">${t('Неделя {week} · ориентировочно', {week:number})}</span>
      ${early}${comparison}${measures}
    </div></div>
    <div class="development-sources">${sources}</div>
    ${weekStory(number, mother)}${tip}
  </section>`;
}

export function babyButton(week) {
  const alt = t('Иллюстрация развития на сроке {week} нед.', {week});
  return `<button class="baby-open" data-stage="${week}" type="button" aria-haspopup="dialog" aria-label="${t('Рассмотреть ближе')} · ${alt}">
    <img width="400" height="400" src="./baby/${week}.webp" alt="${alt}">
    <span aria-hidden="true">＋</span></button>`;
}

export function openPortrait(button) {
  const dialog = document.createElement('dialog');
  let week = Number(button.dataset.stage);
  dialog.className = 'portrait';
  dialog.setAttribute('aria-label', t('Развитие малыша'));
  dialog.innerHTML = `<header><strong>${t('Развитие малыша')}</strong><button class="icon-button" autofocus aria-label="${t('Закрыть')}">×</button></header>
    <div class="portrait-scroll">
    <div class="portrait-frame" tabindex="0"><img draggable="false" alt=""></div>
    <div class="stage-bar">
      <button class="icon-button" aria-label="${t('Предыдущая неделя')}">‹</button>
      <div aria-live="polite"><strong></strong><small></small></div>
      <button class="icon-button" aria-label="${t('Следующая неделя')}">›</button>
    </div>
    <input type="range" min="3" max="42" aria-label="${t('Выбрать неделю')}">
    <article class="portrait-story"></article>
    </div>
    <footer><button class="play-growth">${t('Смотреть рост')}</button><button class="icon-button" aria-label="${t('Уменьшить')}">−</button>
    <output>100%</output><button class="icon-button" aria-label="${t('Увеличить')}">＋</button></footer>`;
  const frame = dialog.querySelector('.portrait-frame');
  const scroll = dialog.querySelector('.portrait-scroll');
  const story = dialog.querySelector('.portrait-story');
  const [close, prev, next, play, minus, plus] = dialog.querySelectorAll('button');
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
  let scale = 1;
  function zoom(next) {
    const x = (frame.scrollLeft + frame.clientWidth / 2) / scale;
    const y = (frame.scrollTop + frame.clientHeight / 2) / scale;
    scale = next;
    frame.classList.toggle('magnified', scale > 1);
    frame.firstElementChild.style.width = scale * 100 + '%';
    frame.scrollLeft = x * scale - frame.clientWidth / 2;
    frame.scrollTop = y * scale - frame.clientHeight / 2;
    dialog.querySelector('output').value = scale * 100 + '%';
    minus.disabled = scale === 1;
    plus.disabled = scale === 3;
  }
  function showWeek(value) {
    week = Math.max(3, Math.min(42, value));
    const language = getLanguage();
    const growth = getGrowth(week, language);
    const length = growth.length || getMilestone(week, language)?.length;
    image.alt = t('Иллюстрация развития на сроке {week} нед.', {week});
    image.src = './baby/' + week + '.webp';
    dialog.querySelector('.stage-bar strong').textContent = t('Неделя {week}', {week});
    dialog.querySelector('.stage-bar small').textContent = [length?.split(' · ')[0], week >= 8 ? growth.weight : ''].filter(Boolean).join(' · ') || t('Иллюстрация без масштаба');
    story.innerHTML = weekStory(week, getMother(week, language));
    scroll.scrollTop = 0;
    slider.value = week;
    prev.disabled = week === 3;
    next.disabled = week === 42;
    zoom(1);
  }
  prev.onclick = () => showWeek(week-1);
  next.onclick = () => showWeek(week+1);
  slider.oninput = () => showWeek(slider.valueAsNumber);
  dialog.onkeydown = event => {
    if (event.target === slider || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showWeek(week + (event.key === 'ArrowLeft' ? -1 : 1));
  };
  let start;
  scroll.addEventListener('touchstart', event => {
    const control = event.target.closest('input,button,a,.magnified');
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
  minus.onclick = () => zoom(scale - 0.5);
  plus.onclick = () => zoom(scale + 0.5);
  frame.firstElementChild.onclick = () => zoom(scale === 1 ? 2 : 1);
  dialog.addEventListener('close', () => {
    pause();
    dialog.remove();
  }, {once:true});
  document.body.append(dialog);
  dialog.showModal();
  showWeek(week);
}
