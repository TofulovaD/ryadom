import { buildPushPayload } from '@block65/webcrypto-web-push';

const origin = 'https://tofulovad.github.io';
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};
const response = status => new Response(null, {status, headers});

export function valid({subscription, times, test} = {}) {
  const {endpoint, keys} = subscription || {};
  return typeof endpoint === 'string' && endpoint.length < 2048 &&
    /^https:\/\/(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\/[\w./:%=-]+$/.test(endpoint) &&
    /^[\w-]{87}$/.test(keys?.p256dh) && /^[\w-]{22}$/.test(keys?.auth) &&
    typeof test === 'boolean' && Array.isArray(times) && times.length <= 5000 &&
    times.every(t => Number.isSafeInteger(t) && t > 0 && t < 8640000000000000);
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/schedule') return response(404);
    if (request.headers.get('Origin') !== origin) return response(403);
    if (request.method === 'OPTIONS') return response(204);
    if (request.method !== 'POST' || request.headers.get('content-type') !== 'application/json' ||
        !(Number(request.headers.get('content-length')) <= 90000)) return response(400);
    const data = await request.json().catch(() => null);
    if (!data || !valid(data)) return response(400);
    const {endpoint,keys} = data.subscription;
    const device = env.DEVICES.getByName(keys.auth + ':' + keys.p256dh);
    return device.fetch('https://device/', {method:'POST', body:JSON.stringify({
      subscription:{endpoint, keys:{auth:keys.auth,p256dh:keys.p256dh}},
      times:data.times, test:data.test
    })});
  }
};

export class Device {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.storage = ctx.storage;
    this.env = env;
  }

  async send(subscription, at) {
    const payload = await buildPushPayload({data:{at},options:{ttl:3600,urgency:'high'}}, subscription, {
      subject:origin + '/ryadom/', publicKey:this.env.PUBLIC_KEY, privateKey:this.env.PRIVATE_KEY
    });
    const result = await fetch(subscription.endpoint, {...payload,redirect:'manual',signal:AbortSignal.timeout(10000)});
    return result.status;
  }

  async schedule(subscription, times) {
    if (!times.length) {
      await this.storage.deleteAlarm();
      await this.storage.delete('schedule');
      return;
    }
    await this.storage.put('schedule', {subscription, times});
    await this.storage.setAlarm(times[0]);
  }

  async fetch(request) {
    const {subscription, times, test} = await request.json();
    return this.ctx.blockConcurrencyWhile(async () => {
      if (test) {
        const last = await this.storage.get('lastTest');
        if (last > Date.now() - 15000) return response(429);
        await this.storage.put('lastTest', Date.now());
        const code = await this.send(subscription, 0).catch(() => 502);
        if (code >= 300) return response(code === 410 ? 410 : 502);
      }
      await this.schedule(subscription, [...new Set(times.filter(t => t > Date.now()))].sort((a,b) => a-b));
      return response(204);
    });
  }

  async alarm(info) {
    await this.ctx.blockConcurrencyWhile(async () => {
      const job = await this.storage.get('schedule');
      if (!job) return;
      const {subscription,times} = job;
      const now = Date.now();
      if (times[0] <= now && now - times[0] < 3600000) {
        const code = await this.send(subscription, times[0]).catch(() => 503);
        if (code === 404 || code === 410) return this.storage.deleteAll();
        if ((code >= 500 || code === 429) && info.retryCount < 5) throw Error('Retry notification');
      }
      await this.schedule(subscription, times.filter(t => t > now));
    });
  }
}
