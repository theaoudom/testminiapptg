'use client';
import { BY_ID } from '@/lib/menu';
import { lineTotal, usd } from '@/lib/cart';
import { useKafe } from './context';
import { Icon } from './icons';

export default function SuccessView() {
  const { t, lang, lastOrder: o } = useKafe();
  if (!o) return null;
  const readyAt = new Date(o.ts + o.pickup * 60_000).toLocaleTimeString(lang === 'km' ? 'km-KH' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <section className="view active">
      <div className="success">
        <div className="check"><Icon.check /></div>
        <h1>{t('placed')}</h1>
        <p>{t('placedSub')}</p>

        <div className="ticket">
          <div className="head">
            <div><small>{t('orderNo')}</small><div className="no">#{o.no}</div></div>
            <div className="time"><small>{t('readyAt')}</small><b>{readyAt}</b></div>
          </div>
          <div className="cut" />
          <div className="body">
            {o.items.map((l, i) => (
              <div className="r" key={i}>
                <span>{l.qty}× {BY_ID[l.id]?.name[lang]}</span>
                <span>{usd(lineTotal(l))}</span>
              </div>
            ))}
            {o.note && <div className="r"><span>📝 {o.note}</span><span /></div>}
            <div className="r total"><span>{t('total')}</span><span>{usd(o.total)}</span></div>
          </div>
        </div>

        <p className="hint">{t('showCounter')}</p>
        {o.notified && <div className="sent"><Icon.check />{t('sentChat')}</div>}
      </div>
    </section>
  );
}
