import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarDiary} from './features.js';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

test('calendar merges symptoms per date and hides retired marks',()=>{
  const days = calendarDiary({dailyMarks:{a:['sleep','walk'],b:['sex','protected']},diary:[
    {date:'a',symptoms:['nausea']},{date:'b',symptoms:['nausea','headache']},{date:'b',symptoms:['headache']}
  ]});
  assert.deepEqual([...days.get('a').values()].map(item=>item.emoji),['🤢']);
  assert.deepEqual([...days.get('b').values()].map(item=>item.emoji),['💗','🤢','🤕']);
});

test('push title is the event and the body gives the time without repeating the app name',async()=>{
  const listeners={};
  let message;
  const events={1:[{title:'Приём у врача',time:'14:30',date:'2027-03-26'}]};
  const self={registration:{scope:'https://example.org/',showNotification:(title,options)=>{message={title,...options};}},
    addEventListener:(type,fn)=>{listeners[type]=fn;}};
  const caches={open:async()=>({match:async()=>({json:async()=>({lang:'ru',events})})})};
  runInNewContext(await readFile('sw.js','utf8'),{self,caches,URL});
  await listeners.push({data:{json:()=>({at:1})},waitUntil:promise=>{message=promise;}});
  await message;
  assert.equal(message.title,'Приём у врача');
  assert.match(message.body,/ · 14:30$/);
  assert.equal(message.data.hash,'#calendar/2027-03-26');
});
