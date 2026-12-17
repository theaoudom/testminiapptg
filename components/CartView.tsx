'use client';
import { BY_ID, PICKUPS } from '@/lib/menu';
import { cartCount, cartTotal, drinksIn, khr, lineTotal, usd } from '@/lib/cart';
import { optsText } from '@/lib/i18n';
import { useKafe } from './context';
import { Icon } from './icons';
import { Empty, Seg, Stepper } from './ui';

export default function CartView() {
  const s = useKafe();
  const { t, lang, cart } = s;
  const backBtn = !s.inTG && (
    <button className="back-btn" aria-label="Back" onClick={() => s.go('menu')}><Icon.back /></button>
  );

  if (!cart.length) {
    return (
      <section className="view active">
        <div className="page-head">{backBtn}<h1>{t('yourOrder')}</h1></div>
        <Empty
          icon="🛍️"
          title={t('emptyCart')}
          sub={t('emptyCartSub')}
          action={<button className="btn" onClick={() => s.go('menu')}>{t('browse')}</button>}
        />
      </section>
    );
  }

  const sub = cartTotal(cart);
  return (
    <section className="view active">
      <div className="page-head">
        {backBtn}
        <h1>{t('yourOrder')}</h1>
        <button className="link" onClick={s.clearCart}>{t('clear')}</button>
      </div>

      <div className="panel">
        {cart.map((l, i) => {
          const p = BY_ID[l.id];
          return (
            <div className="line" key={`${l.id}-${l.size}-${l.temp}-${l.sugar}`}>
              <div className="thumb" style={{ '--tint': p.tint } as React.CSSProperties}>{p.emoji}</div>
              <div className="meta">
                <strong>{p.name[lang]}</strong>
                <small>{optsText(l, t)}</small>
                <span className="price">{usd(lineTotal(l))}</span>
              </div>
              <Stepper value={l.qty} onChange={(d) => s.changeLineQty(i, d)} />
            </div>
          );
        })}
      </div>

      <div className="label">{t('pickup')}</div>
      <Seg value={s.pickup} onChange={s.setPickup} options={PICKUPS.map((n) => ({ v: n, label: t('inMin', { n }) }))} />

      <div className="label">{t('note')}</div>
      <textarea maxLength={140} placeholder={t('notePh')} value={s.note} onChange={(e) => s.setNote(e.target.value)} />

      <div className="panel sum" style={{ marginTop: 14 }}>
        <div className="r"><span>{t('items')}</span><span>{cartCount(cart)}</span></div>
        <div className="r"><span>{t('subtotal')}</span><span>{usd(sub)}</span></div>
        <div className="r earn"><span>☕ {t('earn')}</span><span>+{drinksIn(cart)}</span></div>
        <div className="r total"><span>{t('total')}</span><span>{usd(sub)}<small>≈ {khr(sub)}</small></span></div>
      </div>
    </section>
  );
}
