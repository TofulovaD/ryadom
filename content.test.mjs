import test from 'node:test';
import assert from 'node:assert/strict';
import { getMilestone } from './development.mjs';
import { getWeekNotes } from './weeks.mjs';
import { getLanguage, getLocale, hasLanguage, languages, setLanguage, t } from './i18n.mjs';

test('switches language and interpolates localized labels', () => {
  assert.equal(hasLanguage(), false);
  setLanguage('en');
  assert.equal(getLanguage(), 'en');
  assert.equal(getLocale(), 'en-GB');
  assert.equal(t('Привет, {name}!', { name: 'Alex' }), 'Hi, Alex!');
  setLanguage('uk');
  assert.equal(t('Настройки'), 'Налаштування');
  setLanguage('ru');
  assert.equal(t('Настройки'), 'Настройки');
  assert.throws(() => setLanguage('de'));
});

test('offers week notes and covers all sourced growth weeks in each language', () => {
  for (const [language] of languages) {
    assert.equal(getWeekNotes(language).length, 43);
    for (let week = 4; week <= 40; week += 1) {
      const card = getMilestone(week, language);
      assert.equal(card.week, week);
      assert.match(card.source, new RegExp('/week-' + week + '/$'));
      assert.match(card.length, /\d/);
      assert.ok(card.comparison && card.emoji && card.tip);
    }
    assert.equal(getMilestone(3, language), null);
    assert.equal(getMilestone(42, language).week, 40);
  }
});
