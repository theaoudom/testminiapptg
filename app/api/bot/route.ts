// POST /api/bot — Telegram webhook. Telegram calls this for every message sent to the bot,
// so the bot runs 24/7 on Vercel without a computer running bot code.
// Connect it once with:  npm run set-webhook
import { tgApi, webhookSecret } from '@/lib/server/telegram';

interface Update {
  message?: { chat: { id: number }; from?: { first_name?: string }; text?: string };
}

export async function POST(req: Request) {
  const token = process.env.BOT_TOKEN;
  if (!token) return Response.json({ error: 'BOT_TOKEN is not set' }, { status: 503 });
  if (req.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret(token)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  const update = (await req.json().catch(() => null)) as Update | null;
  const msg = update?.message;
  const appUrl = process.env.WEBAPP_URL || new URL('/', req.url).toString();

  if (msg?.text?.startsWith('/start')) {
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
    }).catch((e) => console.error('start reply failed:', e.message));
  }

  // Always answer 200 so Telegram does not retry the same update.
  return Response.json({ ok: true });
}
