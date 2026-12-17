// POST /api/orders — places an order.
// • Verifies the request really comes from Telegram (when BOT_TOKEN is set)
// • Recomputes prices on the server (never trusts prices from the browser)
// • Sends the receipt to the user's Telegram chat through the bot
import { randomInt } from 'node:crypto';
import { metric } from '@vercel/functions';
import { BY_ID, PICKUPS, type Lang } from '@/lib/menu';
import { cartTotal, lineTotal, sanitizeLines, usd, type Order } from '@/lib/cart';
import { optsText, translator } from '@/lib/i18n';
import { escHtml, tgApi, verifyInitData } from '@/lib/server/telegram';
import type { TgUser } from '@/types/telegram';

const SHOP_TZ = process.env.SHOP_TZ || 'Asia/Phnom_Penh';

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
    try {
      await tgApi(token, 'sendMessage', { chat_id: user.id, parse_mode: 'HTML', text: receipt(order, lang) });
      order.notified = true;
    } catch (e) {
      // The user may not have started the bot yet; the order is still valid.
      console.error('receipt not sent:', (e as Error).message);
    }
  }

  metric('orders.placed', 1, { verified: String(!!user), lang });
  metric('orders.total_usd', order.total);
  metric('orders.latency_ms', Date.now() - started);
  return Response.json({ order });
}

function receipt(o: Order, lang: Lang): string {
  const t = translator(lang);
  const readyAt = new Date(o.ts + o.pickup * 60_000).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', timeZone: SHOP_TZ,
  });
  const lines = o.items
    .map((l) => {
      const opts = optsText(l, t);
      return `• ${l.qty}× ${escHtml(BY_ID[l.id].name[lang])}${opts ? ` <i>(${escHtml(opts)})</i>` : ''} — ${usd(lineTotal(l))}`;
    })
    .join('\n');
  return (
    `✅ <b>${t('orderNo')} #${o.no}</b>\n\n${lines}\n` +
    (o.note ? `\n📝 ${escHtml(o.note)}\n` : '') +
    `\n<b>${t('total')}: ${usd(o.total)}</b>\n⏰ ${t('readyAt')} <b>${readyAt}</b>\n\n${t('showCounter')}`
  );
}
