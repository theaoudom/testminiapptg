'use client';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, PRODUCTS, STAMP_GOAL } from '@/lib/menu';
import { cartCount, freeAvailable, usd } from '@/lib/cart';
import { I18N } from '@/lib/i18n';
import { haptic } from '@/lib/telegram-client';
import { Avatar, displayName, useKafe } from './context';
import { Icon } from './icons';
import { Empty } from './ui';

export default function MenuView() {
  const s = useKafe();
  const { t, lang } = s;
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [greet, setGreet] = useState<'morning' | 'afternoon' | 'evening'>('morning');

  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening');
  }, []);

  const cats = useMemo(() => {
    const list = [...CATEGORIES];
    if (s.favs.length) list.splice(1, 0, { id: 'fav', en: '♥ ' + I18N.en.favs, km: '♥ ' + I18N.km.favs });
    return list;
  }, [s.favs.length]);
  const activeCat = cat === 'fav' && !s.favs.length ? 'all' : cat;

  const query = q.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => {
    if (activeCat === 'fav' && !s.favs.includes(p.id)) return false;
    if (activeCat !== 'all' && activeCat !== 'fav' && p.cat !== activeCat) return false;
    if (query && !`${p.name.en} ${p.name.km} ${p.desc.en}`.toLowerCase().includes(query)) return false;
    return true;
  });
  if (activeCat === 'all' && !query) list.sort((a, b) => Number(!!b.popular) - Number(!!a.popular));

  const title = query
    ? `“${q.trim()}”`
    : activeCat === 'all' ? t('popularNow')
    : activeCat === 'fav' ? t('favs')
    : CATEGORIES.find((c) => c.id === activeCat)![lang];

  const inCycle = s.stamps.n % STAMP_GOAL;
  const free = freeAvailable(s.stamps.n, s.stamps.used);
  const n = cartCount(s.cart);

  return (
    <section className="view active">
      <header className="top">
        <Avatar />
        <div className="hello">
          <small>{t(greet)} 👋</small>
          <strong>{displayName(s)}</strong>
        </div>
        <button className="icon-btn" aria-label="Language" onClick={() => { haptic.select(); s.setLang(lang === 'en' ? 'km' : 'en'); }}>
          {lang === 'en' ? 'ខ្មែរ' : 'EN'}
        </button>
        <button className="icon-btn" aria-label="Cart" onClick={() => s.go('cart')}>
          <Icon.bag />
          {n > 0 && <span className="dot">{n}</span>}
        </button>
      </header>

      <div className="rewards">
        <div className="row">
          <span className="label">{t('rewards')}</span>
          <span className="count">{t('stamps', { n: inCycle, g: STAMP_GOAL })}</span>
        </div>
        <h3>{t('rewardsTitle', { n: STAMP_GOAL - inCycle })}</h3>
        <div className="stamps">
          {Array.from({ length: STAMP_GOAL }, (_, i) => (
            <span key={i} className={`stamp${i < inCycle ? ' on' : ''}`}>{i < inCycle ? '☕' : ''}</span>
          ))}
        </div>
        {free > 0 && <div className="free">{t('freeReady', { n: free })}</div>}
      </div>

      <label className="search">
        <Icon.search />
        <input type="search" autoComplete="off" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
      </label>

      <div className="chips">
        {cats.map((c) => (
          <button key={c.id} className={`chip${activeCat === c.id ? ' on' : ''}`} onClick={() => { haptic.select(); setCat(c.id); }}>
            {c[lang]}
          </button>
        ))}
      </div>

      <h2 className="section-title">{title}</h2>
      <div className="grid">
        {list.length === 0 && <Empty icon="🔍" title={t('noResults')} sub={t('noResultsSub')} />}
        {list.map((p) => (
          <article key={p.id} className="card" onClick={() => s.openProduct(p.id)}>
            <div className="art" style={{ '--tint': p.tint } as React.CSSProperties}>
              <span className="emoji">{p.emoji}</span>
              {p.popular && <span className="badge">★ {t('popular')}</span>}
              <button
                className={`fav${s.favs.includes(p.id) ? ' on' : ''}`}
                aria-label="Favourite"
                onClick={(e) => { e.stopPropagation(); s.toggleFav(p.id); }}
              >
                <Icon.heart />
              </button>
            </div>
            <div className="card-body">
              <h3>{p.name[lang]}</h3>
              <p>{p.desc[lang]}</p>
              <div className="card-foot">
                <span className="price">{usd(p.price)}</span>
                <button className="add" aria-label="Add" onClick={(e) => { e.stopPropagation(); s.quickAdd(p.id); }}>
                  <Icon.plus />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
