// Bot message texts (HTML). Server only.
import 'server-only';
import { BY_ID, type Lang } from '@/lib/menu';
import { lineTotal, usd, type Order } from '@/lib/cart';
import { optsText, translator } from '@/lib/i18n';
import type { TgUser } from '@/types/telegram';
import { escHtml } from './telegram';

const SHOP_TZ = process.env.SHOP_TZ || 'Asia/Phnom_Penh';

export const shopTime = (ts: number) =>
  new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: SHOP_TZ });

function itemLines(o: Order, lang: Lang) {
  const t = translator(lang);
  return o.items
    .map((l) => {
      const opts = optsText(l, t);
      return `• ${l.qty}× ${escHtml(BY_ID[l.id].name[lang])}${opts ? ` <i>(${escHtml(opts)})</i>` : ''} — ${usd(lineTotal(l))}`;
    })
    .join('\n');
}

/** Receipt sent to the customer. */
export function receiptText(o: Order, lang: Lang) {
  const t = translator(lang);
  return (
    `✅ <b>${t('orderNo')} ${o.no}</b>\n\n${itemLines(o, lang)}\n` +
    (o.note ? `\n📝 ${escHtml(o.note)}\n` : '') +
    `\n<b>${t('total')}: ${usd(o.total)}</b>\n⏰ ${t('readyAt')} <b>${shopTime(o.ts + o.pickup * 60_000)}</b>\n\n${t('showCounter')}`
  );
}

/** Ticket posted in the staff group (always English). */
export function staffText(o: Order, user: TgUser | null) {
  const who = user
    ? `${escHtml([user.first_name, user.last_name].filter(Boolean).join(' '))}${user.username ? ` (@${escHtml(user.username)})` : ''}`
    : 'Unverified customer';
  return (
    `🆕 <b>New order ${o.no}</b>\n👤 ${who}\n\n${itemLines(o, 'en')}\n` +
    (o.note ? `\n📝 <b>${escHtml(o.note)}</b>\n` : '') +
    `\n<b>Total: ${usd(o.total)}</b>\n⏰ Pickup at <b>${shopTime(o.ts + o.pickup * 60_000)}</b> (in ${o.pickup} min)`
  );
}

/** Sent to the customer when staff tap "Mark ready". */
export function readyText(no: string, lang: Lang) {
  return lang === 'km'
    ? `☕ <b>ការកុម្ម៉ង់ ${no} រួចរាល់ហើយ!</b>\nសូមមកយកនៅបញ្ជរ។ សូមអរគុណ!`
    : `☕ <b>Your order ${no} is ready!</b>\nPlease collect it at the counter. Enjoy!`;
}
