// Connects your bot to the app deployed on Vercel. Run once after deploying:
//   npm run set-webhook        (reads BOT_TOKEN and WEBAPP_URL from .env)
import { createHash } from 'node:crypto';

const { BOT_TOKEN, WEBAPP_URL } = process.env;
if (!BOT_TOKEN || !WEBAPP_URL?.startsWith('https://')) {
  console.error('Set BOT_TOKEN and WEBAPP_URL (https://...) in .env first.');
  process.exit(1);
}
const base = WEBAPP_URL.endsWith('/') ? WEBAPP_URL : WEBAPP_URL + '/';
// Must match webhookSecret() in lib/server/telegram.ts
const secret = createHash('sha256').update(BOT_TOKEN).digest('hex').slice(0, 32);

async function api(method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`${method}: ${json.description}`);
  return json.result;
}

await api('setWebhook', { url: base + 'api/bot', secret_token: secret, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
await api('setChatMenuButton', { menu_button: { type: 'web_app', text: '☕ Order', web_app: { url: base } } });
await api('setMyCommands', { commands: [{ command: 'start', description: 'Open Kafe Mekong' }] });

const me = await api('getMe');
const info = await api('getWebhookInfo');
console.log(`✅ @${me.username} connected`);
console.log(`   Mini App: ${base}`);
console.log(`   Webhook:  ${info.url}${info.last_error_message ? `  (last error: ${info.last_error_message})` : ''}`);
