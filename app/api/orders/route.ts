// POST /api/orders — places an order.
// • Verifies the request really comes from Telegram (when BOT_TOKEN is set)
// • Recomputes prices on the server (never trusts prices from the browser)
// • Sends the receipt to the customer, and the ticket to the staff group
import { randomInt } from 'node:crypto';
import { metric } from '@vercel/functions';
import { PICKUPS, type Lang } from '@/lib/menu';
import { cartTotal, sanitizeLines, type Order } from '@/lib/cart';
import { tgApi, verifyInitData } from '@/lib/server/telegram';
import { receiptText, staffText } from '@/lib/server/messages';
import type { TgUser } from '@/types/telegram';

export async function POST(req: Request) {
  const started = Date.now();
  let body: { initData?: string; items?: unknown; pickup?: number; note?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const token = process.env.BOT_TOKEN;
  let user: TgUser | null = null;
  if (token) {
    user = verifyInitData(String(body.initData ?? ''), token);
    if (!user) {
      metric('orders.rejected', 1, { reason: 'invalid_init_data' });
      return Response.json({ error: 'Open this app from Telegram to place an order.' }, { status: 401 });
    }
  }

  const items = sanitizeLines(body.items);
  if (!items.length) return Response.json({ error: 'Your order is empty.' }, { status: 400 });

  const lang: Lang = body.lang === 'km' ? 'km' : 'en';
  const pickup = PICKUPS.includes(Number(body.pickup)) ? Number(body.pickup) : 20;
  const order: Order = {
    no: 'K' + randomInt(100, 1000),
    ts: Date.now(),
    pickup,
    note: String(body.note ?? '').trim().slice(0, 140),
    total: cartTotal(items),
    items,
    notified: false,
  };

  // TODO: save the order to a database here (e.g. Neon Postgres from the Vercel Marketplace).

  if (token && user) {
    const staffChat = process.env.STAFF_CHAT_ID;
    const [receipt, staff] = await Promise.allSettled([
      tgApi(token, 'sendMessage', { chat_id: user.id, parse_mode: 'HTML', text: receiptText(order, lang) }),
      staffChat
        ? tgApi(token, 'sendMessage', {
            chat_id: staffChat,
            parse_mode: 'HTML',
            text: staffText(order, user),
            // callback_data max 64 bytes: "ready:<userId>:<orderNo>:<lang>"
            reply_markup: { inline_keyboard: [[{ text: '✅ Mark ready', callback_data: `ready:${user.id}:${order.no}:${lang}` }]] },
          })
        : Promise.resolve(null),
    ]);
    order.notified = receipt.status === 'fulfilled';
    if (receipt.status === 'rejected') console.error('receipt not sent:', receipt.reason?.message);
    if (staff.status === 'rejected') console.error('staff ticket not sent:', staff.reason?.message);
    metric('orders.staff_notified', staff.status === 'fulfilled' && staffChat ? 1 : 0);
  }

  metric('orders.placed', 1, { verified: String(!!user), lang });
  metric('orders.total_usd', order.total);
  metric('orders.latency_ms', Date.now() - started);
  return Response.json({ order });
}
