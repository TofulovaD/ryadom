import { getMilestone } from './development.mjs';
import { getMother } from './mother.mjs';
import { getGrowth } from './growth.mjs';
import { getLanguage, t } from './i18n.mjs';
import { escapeHTML as esc } from './core.mjs';

function source(url, label) {
  return url ? `<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t(label)} ↗</a>` : '';
}

function measurement(label, value) {
  return `<div><dt>${t(label)}</dt><dd>${esc(value)}</dd></div>`;
}

export function babyCard(number, compact = false) {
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
    source(mother.source, 'Самочувствие'),
  ].join('');
  const detail = milestone?.week === number && milestone.description
    ? `<p class="baby-detail">${esc(milestone.description)}</p>` : '';
  const tip = !compact && milestone?.week === number
    ? `<div class="development-tip"><strong>${t('Совет на этот срок')}</strong><p>${esc(milestone.tip)}</p>${source(milestone.tipSource, 'Совет')}</div>` : '';
  return `<section class="panel development baby-card${compact ? ' compact' : ''}">
    <div class="baby-summary">${image}<div>
      <span class="overline">${t('Неделя {week} · ориентировочно', {week:number})}</span>
      ${early}${comparison}${measures}
    </div></div>
    ${compact ? '' : detail}
    <div class="mother"><h2>${t('Что происходит с мамой')}</h2><p>${esc(mother.text)}</p></div>
    ${compact ? '' : `<div class="development-sources">${sources}</div>${tip}`}
  </section>`;
}

export function babyButton(week) {
  const alt = t('Иллюстрация развития на сроке {week} нед.', {week});
  return `<button class="baby-open" type="button" aria-haspopup="dialog" aria-label="${t('Рассмотреть ближе')} · ${alt}">
    <img width="400" height="400" src="./baby/${week}.webp" alt="${alt}">
    <span aria-hidden="true">＋</span></button>`;
}

export function openPortrait(button) {
  const dialog = document.createElement('dialog');
  const image = button.querySelector('img');
  dialog.className = 'portrait';
  dialog.setAttribute('aria-label', image.alt);
  dialog.innerHTML = `<header><strong>${image.alt}</strong><button class="icon-button" autofocus aria-label="${t('Закрыть')}">×</button></header>
    <div class="portrait-frame" tabindex="0"><img src="${image.src}" alt="${image.alt}"></div>
    <footer><button class="icon-button" aria-label="${t('Уменьшить')}">−</button>
    <output>100%</output><button class="icon-button" aria-label="${t('Увеличить')}">＋</button></footer>`;
  const frame = dialog.querySelector('.portrait-frame');
  const [close, minus, plus] = dialog.querySelectorAll('button');
  let scale = 1;
  function zoom(next) {
    const x = (frame.scrollLeft + frame.clientWidth / 2) / scale;
    const y = (frame.scrollTop + frame.clientHeight / 2) / scale;
    scale = next;
    frame.firstElementChild.style.width = scale * 100 + '%';
    frame.scrollLeft = x * scale - frame.clientWidth / 2;
    frame.scrollTop = y * scale - frame.clientHeight / 2;
    dialog.querySelector('output').value = scale * 100 + '%';
    minus.disabled = scale === 1;
    plus.disabled = scale === 3;
  }
  close.onclick = () => dialog.close();
  minus.onclick = () => zoom(scale - 0.5);
  plus.onclick = () => zoom(scale + 0.5);
  frame.firstElementChild.onclick = () => zoom(scale === 1 ? 2 : 1);
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  document.body.append(dialog);
  dialog.showModal();
  zoom(1);
}
