import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createECDH,randomBytes} from 'node:crypto';
import {Device,valid} from './worker.mjs';

const key = createECDH('prime256v1');
const publicKey = key.generateKeys().toString('base64url');
const subscription = {endpoint:'https://web.push.apple.com/QTest',keys:{
  p256dh:createECDH('prime256v1').generateKeys().toString('base64url'),
  auth:randomBytes(16).toString('base64url')
}};
const job = {subscription,times:[Date.now()+10000],test:false};

test('accepts Apple subscriptions and rejects foreign endpoints',()=>{
  assert.ok(valid(job));
  assert.ok(!valid({...job,subscription:{...subscription,endpoint:'https://web.push.apple.com.example.org/test'}}));
  assert.ok(!valid({...job,times:['bad']}));
});

test('schedules, sends encrypted payload and cancels',async t=>{
  const storage=new Map();
  storage.put=storage.set;
  storage.setAlarm=at=>storage.set('alarm',at);
  storage.deleteAlarm=()=>storage.delete('alarm');
  const device=new Device({storage,blockConcurrencyWhile:fn=>fn()},{PUBLIC_KEY:publicKey,PRIVATE_KEY:key.getPrivateKey().toString('base64url')});
  const update=data=>device.fetch(new Request('https://device/',{method:'POST',body:JSON.stringify(data)}));
  await update(job);
  assert.equal(storage.get('alarm'),job.times[0]);
  const send=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:201}));
  storage.get('schedule').times.unshift(Date.now()-100);
  await device.alarm({retryCount:0});
  assert.equal(send.mock.calls.length,1);
  const payload=send.mock.calls[0].arguments[1];
  assert.match(payload.headers.authorization,/^vapid t=/);
  assert.equal(payload.headers['content-encoding'],'aes128gcm');
  assert.equal(storage.get('alarm'),job.times[0]);
  await update({...job,times:[]});
  assert.equal(storage.size,0);
});
