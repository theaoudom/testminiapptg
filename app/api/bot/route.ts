// POST /api/bot — Telegram webhook. Telegram calls this for every update to the bot,
// so the bot runs 24/7 on Vercel without a computer running bot code.
// Connect it once with:  curl -X POST https://<your-app>/api/setup
import { metric } from '@vercel/functions';
import { tgApi, webhookSecret } from '@/lib/server/telegram';
import { readyText, shopTime } from '@/lib/server/messages';

interface Chat { id: number; type: string; title?: string }
interface Message { message_id: number; chat: Chat; from?: { first_name?: string }; text?: string }
interface Update {
  message?: Message;
  callback_query?: { id: string; from: { first_name?: string }; message?: Message; data?: string };
}

export async function POST(req: Request) {
  const token = process.env.BOT_TOKEN;
  if (!token) return Response.json({ error: 'BOT_TOKEN is not set' }, { status: 503 });
  if (req.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret(token)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  const update = (await req.json().catch(() => null)) as Update | null;
  try {
    if (update?.callback_query) await onButton(token, update.callback_query);
    else if (update?.message?.text) await onText(token, update.message, req);
  } catch (e) {
    console.error('webhook:', (e as Error).message);
  }
  // Always answer 200 so Telegram does not retry the same update.
  return Response.json({ ok: true });
}

async function onText(token: string, msg: Message, req: Request) {
  const cmd = msg.text!.split(/[\s@]/)[0];

  if (cmd === '/chatid') {
    await tgApi(token, 'sendMessage', {
      chat_id: msg.chat.id,
      parse_mode: 'HTML',
      text: `🆔 This chat's ID is <code>${msg.chat.id}</code>\n\nUse it as <b>STAFF_CHAT_ID</b> to receive new orders here.`,
    });
    return;
  }

  if (cmd === '/start' && msg.chat.type === 'private') {
    const appUrl = process.env.WEBAPP_URL || new URL('/', req.url).toString();
    const name = (msg.from?.first_name || 'there').replace(/[<>&]/g, '');
    await tgApi(token, 'sendMessage', {
      chat_id: msg.chat.id,
      parse_mode: 'HTML',
      text:
        `☕ <b>Welcome to Kafe Mekong, ${name}!</b>\n\n` +
        `Order coffee, tea and fresh bakery, skip the queue and collect stamps. ` +
        `Every 10 drinks gets you one free.\n\n` +
        `សូមស្វាគមន៍! កុម្ម៉ង់កាហ្វេ ហើយមកយកដោយមិនចាំបាច់តម្រង់ជួរ។`,
      reply_markup: { inline_keyboard: [[{ text: '☕ Open menu', web_app: { url: appUrl } }]] },
    });
  }
}

async function onButton(token: string, cq: NonNullable<Update['callback_query']>) {
  const answer = (text: string) => tgApi(token, 'answerCallbackQuery', { callback_query_id: cq.id, text });
  const [kind, userId, orderNo, lang] = (cq.data || '').split(':');

  if (kind === 'done') return answer('Already marked ready ✅');
  if (kind !== 'ready' || !cq.message) return answer('');

  // Only buttons inside the configured staff group are accepted.
  if (String(cq.message.chat.id) !== String(process.env.STAFF_CHAT_ID)) return answer('Not allowed here.');

  const staffName = (cq.from.first_name || 'staff').slice(0, 20);
  // Swap the button first, so a second tap cannot notify the customer twice.
  await tgApi(token, 'editMessageReplyMarkup', {
    chat_id: cq.message.chat.id,
    message_id: cq.message.message_id,
    reply_markup: { inline_keyboard: [[{ text: `✅ Ready · ${staffName} · ${shopTime(Date.now())}`, callback_data: 'done' }]] },
  });

  try {
    await tgApi(token, 'sendMessage', {
      chat_id: Number(userId),
      parse_mode: 'HTML',
      text: readyText(orderNo, lang === 'km' ? 'km' : 'en'),
    });
    metric('orders.marked_ready', 1);
    await answer(`Customer notified: ${orderNo} is ready`);
  } catch (e) {
    console.error('ready notice failed:', (e as Error).message);
    await answer('Could not message the customer (they may have blocked the bot).');
  }
}
