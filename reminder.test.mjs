import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarFile, dueAlerts} from './reminders.mjs';

const event = {id:'a', title:'Check, A; B', date:'2027-03-28', reminders:[1440,60,0]};

test('calendar exports local time, folded Unicode notes and distinct alarms', () => {
  const file = calendarFile({...event, notes:'🌷'.repeat(40) + '\nEND:VEVENT'});
  assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  assert.ok(file.includes('SUMMARY:Check\\, A\\; B'));
  assert.ok(file.includes('DTSTART:20270328T090000'));
  assert.deepEqual(file.match(/TRIGGER:.+/g), ['TRIGGER:-P1D','TRIGGER:-PT60M','TRIGGER:PT0M']);
  assert.equal(file.split('\r\n').filter(line => line === 'END:VEVENT').length,1);
  assert.throws(() => calendarFile({...event, time:'25:00'}));
});

test('daily alerts preserve wall time and skip completed or expired events', () => {
  const alerts = time => dueAlerts([event,{...event, done:true}],new Date(time).getTime());
  assert.equal(alerts('2027-03-27T08:59').length,0);
  const first = alerts('2027-03-27T09:00');
  assert.equal(first.length,1);
  assert.notEqual(first[0].key,alerts('2027-03-28T08:00')[0].key);
  assert.equal(alerts('2027-03-28T09:01').length,0);
});
import {plan} from './push.mjs';

test('groups simultaneous reminders, skips completed tasks and omits notes', () => {
  const start = new Date(event.date+'T09:00').getTime();
  const events = plan([event,{...event,done:true},{...event,title:'Task',notes:'private',reminders:[0]}],start-1000);
  assert.deepEqual(Object.keys(events),[String(start)]);
  assert.equal(events[start].length,2);
  assert.ok(!JSON.stringify(events).includes('private'));
  assert.deepEqual(plan([event],start),{});
});
