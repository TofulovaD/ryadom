import {getLanguage} from './i18n.mjs';
import {reminderTime} from './reminders.mjs';

const key = 'BDvxK2uwmTq0AHwM3jpd0c0VKtEyhO3kLv_mNmVr72ehfFrIHec6YYnXiiuuWY7GmGODHNoBQClvqdvDuSz6OFI';
const url = 'https://ryadom-push.gastyt2.workers.dev/schedule';
const label = (ru,en,uk) => ({ru,en,uk})[getLanguage()];
const supported = () => 'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window;
const enabled = () => localStorage.getItem('ryadom-push') === 'on';
let previous = '';
let pending = Promise.resolve();
let busy = false;
let error = '';

export function plan(entries, now = Date.now()) {
  const events = {};
  for (const entry of entries) {
    if (entry.done || !entry.date) continue;
    const time = entry.time || '09:00';
    const start = new Date(entry.date + 'T' + time).getTime();
    for (const offset of new Set(entry.reminders)) {
      const at = reminderTime(start,offset);
      if (at <= now) continue;
      (events[at] ??= []).push({text:entry.title + ' · ' + entry.date + ' ' + time, date:entry.date});
    }
  }
  return events;
}

export function pushPanel() {
  const title = label('Уведомления','Notifications','Сповіщення');
  const help = label('На iPhone откройте приложение с экрана «Домой» (iOS 16.4 или новее).','On iPhone, open the app from your Home Screen (iOS 16.4 or newer).','На iPhone відкрийте застосунок з початкового екрана (iOS 16.4 або новіша).');
  const denied = label('Разрешите уведомления в системных настройках.','Allow notifications in system settings.','Дозвольте сповіщення в системних налаштуваннях.');
  const privacy = label('Сервер получает время напоминаний и подписку устройства. Названия показываются на экране уведомлений.','Only reminder times and the device subscription are sent. Titles appear in notifications.','Сервер отримує час нагадувань і підписку пристрою. Назви видно у сповіщеннях.');
  const on = enabled();
  const ready = supported() && Notification.permission !== 'denied';
  const actions = on ? '<button type="button" class="button secondary" data-push="test">'+label('Отправить пробное','Send test','Надіслати пробне')+'</button><button type="button" class="text-btn" data-push="off">'+label('Отключить','Turn off','Вимкнути')+'</button>' :
    '<button type="button" class="button" data-push="on">'+label('Включить уведомления','Enable notifications','Увімкнути сповіщення')+'</button>';
  return '<h2>'+title+'</h2><p aria-live="polite">'+(error || (!supported() ? help : !ready ? denied : busy ? '…' : on ? label('Включены · работают и при закрытом приложении','On · even when the app is closed','Увімкнено · навіть коли застосунок закритий') : privacy))+'</p>' +
    (ready ? '<div class="settings-actions">'+actions+'</div>' : '');
}

function refresh() {
  const panel = document.querySelector('#push-settings');
  if (panel) {
    panel.innerHTML = pushPanel();
    panel.querySelectorAll('button').forEach(button => button.disabled = busy);
  }
}

async function sync(entries, action) {
  const off = action === 'off';
  const first = action === 'on';
  if (!first && !enabled()) return;
  const events = off ? {} : plan(entries);
  const local = JSON.stringify({events,lang:getLanguage()});
  if (!action && local === previous) return;
  const registration = await navigator.serviceWorker.ready;
  const manager = registration.pushManager;
  let subscription = await manager.getSubscription();
  if (!subscription && !off) {
    if (Notification.permission !== 'granted') throw Error('Permission required');
    subscription = await manager.subscribe({userVisibleOnly:true,applicationServerKey:key});
  }
  const cache = await caches.open('ryadom-notifications');
  await cache.put('./notification-data', new Response(local));
  if (subscription) {
    const result = await fetch(url,{
      method:'POST', headers:{'Content-Type':'application/json'},keepalive:true,
      body:JSON.stringify({subscription,times:Object.keys(events).map(Number),test:action === 'test' || first}),
      signal:AbortSignal.timeout(16000)
    });
    if (result.status === 410) await subscription.unsubscribe();
    if (!result.ok) throw Error(String(result.status));
    if (off) await subscription.unsubscribe();
  }
  if (off) localStorage.removeItem('ryadom-push');
  else localStorage.setItem('ryadom-push','on');
  previous = off ? '' : local;
}

export function syncPush(entries, action = '') {
  if (!supported() || (!enabled() && !action && !busy)) return;
  if (action) busy = true;
  const permission = action === 'on' ? Notification.requestPermission() : null;
  pending = pending.then(async () => {
    try {
      if (permission && await permission !== 'granted') return;
      await sync(entries(), action);
      error = '';
    } catch (reason) {
      previous = '';
      error = reason.message === '429' ? label('Повторите через 15 секунд.','Try again in 15 seconds.','Повторіть за 15 секунд.') :
        label('Не удалось обновить уведомления. Проверьте интернет и разрешения.','Could not update notifications. Check your connection and permissions.','Не вдалося оновити сповіщення. Перевірте інтернет і дозволи.');
      const status = document.querySelector('#status');
      if (status && !document.querySelector('#push-settings')) {
        status.textContent = error;
        status.hidden = false;
      }
    } finally {
      if (action) busy = false;
      refresh();
    }
  });
  if (action) refresh();
  return pending;
}
