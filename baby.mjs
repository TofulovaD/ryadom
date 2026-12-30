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
  const stage = Math.min(number, 38);
  const caption = stage === 38 ? t('38–42 недели · без масштаба') : t('Иллюстрация без масштаба');
  const image = number >= 3
    ? `<figure class="baby-art"><img width="400" height="400" src="./baby/${stage}.webp" alt="${t('Иллюстрация развития на сроке {week} нед.', {week:stage === 38 ? '38–42' : stage})}"><figcaption>${caption}</figcaption></figure>`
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
