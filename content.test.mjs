import test from 'node:test';
import assert from 'node:assert/strict';
import { getMilestone } from './development.mjs';
import { getWeekNotes } from './weeks.mjs';
import { getMother } from './mother.mjs';
import { getGrowth } from './growth.mjs';
import { babyCard } from './baby.mjs';
import { early } from './early.mjs';
import { middle } from './middle.mjs';
import { late } from './late.mjs';
import { escapeHTML } from './core.mjs';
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

test('matches the selected week across growth, maternal changes and illustration', () => {
  for (const [language] of languages) {
    setLanguage(language);
    for (let week = 0; week <= 42; week++) {
      const card = babyCard(week);
      const mother = getMother(week, language);
      assert.ok(mother.text.length > 10);
      assert.match(mother.source, /^https:/);
      assert.equal(card.includes('class="baby-art"'), week >= 3);
      if (week >= 3) assert.ok(card.includes('./baby/' + week + '.webp'));
      const growth = getGrowth(week, language);
      assert.equal(/\d/.test(growth.weight), week >= 8);
      if (week >= 41) assert.ok(card.includes(growth.length));
    }
  }
});

test('all illustrated weeks have sourced development and activity notes alongside maternal changes', () => {
  const stories = { ...early, ...middle, ...late };
  assert.equal(Object.keys(stories).length, 40);
  for (const [language] of languages) {
    setLanguage(language);
    for (let week = 3; week <= 42; week++) {
      const story = stories[week];
      assert.match(story.source, /^https:\/\//);
      assert.equal(story[language].length, 2);
      const card = babyCard(week);
      for (const text of [...story[language], getMother(week, language).text]) {
        assert.ok(text.trim().length > 8 && card.includes(escapeHTML(text)), language + ' ' + week);
      }
    }
  }
});
