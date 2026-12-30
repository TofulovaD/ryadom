import test from 'node:test';
import assert from 'node:assert/strict';
import { dayNumber, addDays, todayISO, dueFromPeriod, pregnancyAt, calendarMonth, shiftMonth, escapeHTML } from './core.mjs';

test('calendar dates reject impossible input and use whole days', () => {
  assert.ok(Number.isNaN(dayNumber('2026-02-29')));
  assert.ok(Number.isNaN(dayNumber('2026-2-01')));
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(todayISO(new Date(2026, 11, 30, 0, 15)), '2026-12-30');
});

test('estimated due date respects the selected cycle length', () => {
  assert.equal(dueFromPeriod('2026-01-01'), '2026-10-08');
  assert.equal(dueFromPeriod('2026-01-01', 32), '2026-10-12');
});

test('pregnancy progresses across trimester boundaries and beyond the estimate', () => {
  assert.deepEqual(pregnancyAt('2026-10-08', '2026-10-08'), { weeks: 40, days: 0, remaining: 0, trimester: 3, progress: 1 });
  assert.equal(pregnancyAt('2026-10-08', '2026-04-08').trimester, 1);
  assert.equal(pregnancyAt('2026-10-08', '2026-04-09').trimester, 2);
  assert.equal(pregnancyAt('2026-10-08', '2026-07-16').trimester, 3);
  assert.equal(pregnancyAt('2026-10-08', '2026-10-13').days, 5);
  assert.equal(pregnancyAt('2026-10-08', '2026-10-13').progress, 1);
});

test('month grid starts Monday and spans year boundaries', () => {
  assert.equal(calendarMonth('2026-01')[0], '2025-12-29');
  assert.equal(calendarMonth('2026-01').length, 42);
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
});

test('user-entered notes can be placed in HTML safely', () => {
  assert.equal(escapeHTML('<"&\'>'), '&lt;&quot;&amp;&#39;&gt;');
});
