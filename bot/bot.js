// Kafe Mekong bot — no dependencies, Node.js 20+.
// Run:  node --env-file=.env bot/bot.js
//
// What it does:
//   • sets the chat "Menu" button to open the Mini App
//   • /start → welcome message with an "Open menu" button
//   • gives a reply-keyboard "🛒 Order" button (needed for the app's "Send receipt to chat")
//   • receives the order (message.web_app_data) and replies with a formatted receipt

const TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;
if (!TOKEN || !WEBAPP_URL) {
  console.error('Missing BOT_TOKEN or WEBAPP_URL. Copy .env.example to .env and fill it in.');
  process.exit(1);
}
if (!WEBAPP_URL.startsWith('https://')) {
  console.error('WEBAPP_URL must be an https:// address (Telegram requires HTTPS).');
  process.exit(1);
}

async function api(method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`${method}: ${json.description}`);
  return json.result;
}

const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const money = (n) => '$' + Number(n || 0).toFixed(2);

async function onStart(msg) {
  const name = esc(msg.from?.first_name || 'there');
  await api('sendMessage', {
    chat_id: msg.chat.id,
    parse_mode: 'HTML',
    text:
      `☕ <b>Welcome to Kafe Mekong, ${name}!</b>\n\n` +
      `Order coffee, tea and fresh bakery, skip the queue and collect stamps — ` +
      `every 10 drinks gets you one free.\n\n` +
      `សូមស្វាគមន៍! កុម្ម៉ង់កាហ្វេ ហើយមកយកដោយមិនចាំបាច់តម្រង់ជួរ។`,
    reply_markup: { inline_keyboard: [[{ text: '☕ Open menu', web_app: { url: WEBAPP_URL } }]] },
  });
  await api('sendMessage', {
    chat_id: msg.chat.id,
    text: 'Tip: order with the 🛒 button below to get your receipt in this chat.',
    reply_markup: {
      keyboard: [[{ text: '🛒 Order', web_app: { url: WEBAPP_URL } }]],
      resize_keyboard: true,
      is_persistent: true,
    },
  });
}

async function onOrder(msg) {
  let o;
  try {
    o = JSON.parse(msg.web_app_data.data);
  } catch {
    return api('sendMessage', { chat_id: msg.chat.id, text: 'Sorry, that order could not be read.' });
  }
  const lines = (o.items || [])
    .map((i) => `• ${i.q}× ${esc(i.n)}${i.o ? ` <i>(${esc(i.o)})</i>` : ''} — ${money(i.p)}`)
    .join('\n');

  await api('sendMessage', {
    chat_id: msg.chat.id,
    parse_mode: 'HTML',
    text:
      `✅ <b>Order #${esc(o.no)} confirmed</b>\n\n${lines}\n` +
      (o.note ? `\n📝 ${esc(o.note)}\n` : '') +
      `\n<b>Total: ${money(o.total)}</b>\n⏰ Ready at <b>${esc(o.readyAt)}</b> (≈${Number(o.pickup) || 0} min)\n\n` +
      `Show order number <b>#${esc(o.no)}</b> at the counter.`,
  });
  console.log(`Order #${o.no} from ${msg.from?.username || msg.from?.id}: ${money(o.total)}`);
}

async function handle(update) {
  const msg = update.message;
  if (!msg) return;
  if (msg.web_app_data) return onOrder(msg);
  if (msg.text?.startsWith('/start')) return onStart(msg);
}

async function main() {
  await api('deleteWebhook');
  await api('setChatMenuButton', { menu_button: { type: 'web_app', text: '☕ Order', web_app: { url: WEBAPP_URL } } });
  await api('setMyCommands', { commands: [{ command: 'start', description: 'Open Kafe Mekong' }] });
  const me = await api('getMe');
  console.log(`@${me.username} is running. Mini App: ${WEBAPP_URL}`);

  let offset = 0;
  for (;;) {
    try {
      const updates = await api('getUpdates', { offset, timeout: 30, allowed_updates: ['message'] });
      for (const u of updates) {
        offset = u.update_id + 1;
        await handle(u).catch((e) => console.error('handler:', e.message));
      }
    } catch (e) {
      console.error('poll:', e.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

main();
