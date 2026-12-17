'use client';
import { useEffect, useState } from 'react';
import { BY_ID } from '@/lib/menu';
import { usd, type Order } from '@/lib/cart';
import type { T } from '@/lib/i18n';
import { useKafe } from './context';
import { Empty } from './ui';

function status(o: Order, now: number, t: T) {
  const elapsed = now - o.ts;
  const due = o.pickup * 60_000;
  if (elapsed < due) return { cls: 'prep', label: t('prep'), pct: Math.max(6, (elapsed / due) * 100) };
  if (elapsed < due + 3_600_000) return { cls: 'ready', label: t('ready') };
  return { cls: 'done', label: t('done') };
}

export default function OrdersView() {
  const s = useKafe();
  const { t, lang } = s;
  const [now, setNow] = useState(() => Date.now());

  // Keep statuses fresh while this tab is open.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="view active">
      <div className="page-head"><h1>{t('orders')}</h1></div>
      {s.orders.length === 0 && (
        <Empty
          icon="🧾"
          title={t('noOrders')}
          sub={t('noOrdersSub')}
          action={<button className="btn" onClick={() => s.go('menu')}>{t('browse')}</button>}
        />
      )}
      {s.orders.map((o) => {
        const st = status(o, now, t);
        const when = new Date(o.ts).toLocaleString(lang === 'km' ? 'km-KH' : 'en-US', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        });
        return (
          <div className="order" key={o.no + o.ts}>
            <div className="top-row"><span className="no">#{o.no}</span><span className={`pill ${st.cls}`}>{st.label}</span></div>
            <div className="when">{when}</div>
            <div className="items">{o.items.map((l) => `${l.qty}× ${BY_ID[l.id]?.name[lang] ?? '?'}`).join(', ')}</div>
            {st.pct && <div className="progress"><i style={{ width: `${st.pct}%` }} /></div>}
            <div className="bottom">
              <span className="price">{usd(o.total)}</span>
              <button className="btn ghost sm" onClick={() => s.reorder(o)}>↻ {t('reorder')}</button>
            </div>
          </div>
        );
      })}
    </section>
  );
}
