'use client';
import { freeAvailable, usd } from '@/lib/cart';
import { getTg } from '@/lib/telegram-client';
import type { Lang } from '@/lib/menu';
import { Avatar, displayName, useKafe } from './context';
import { Seg } from './ui';

export default function ProfileView() {
  const s = useKafe();
  const { t, user } = s;
  const tg = getTg();
  const spent = s.orders.reduce((a, o) => a + o.total, 0);

  return (
    <section className="view active">
      <div className="page-head"><h1>{t('profile')}</h1></div>

      <div className="profile-card">
        <Avatar />
        <div>
          <strong>{displayName(s)}</strong>
          <small>{user?.username ? '@' + user.username : user ? 'ID ' + user.id : t('browserMode')}</small>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><b>{s.orders.length}</b><span>{t('orders')}</span></div>
        <div className="stat"><b>{usd(spent)}</b><span>{t('totalSpent')}</span></div>
        <div className="stat"><b>{Math.max(0, freeAvailable(s.stamps.n, s.stamps.used))}</b><span>{t('freeDrinks')}</span></div>
      </div>

      <div className="settings">
        <div className="setting">
          <span className="k">{t('language')}</span>
          <Seg<Lang> value={s.lang} onChange={s.setLang} options={[{ v: 'en', label: 'English' }, { v: 'km', label: 'ខ្មែរ' }]} />
        </div>
        <div className="setting">
          <span className="k">{t('theme')}</span>
          <span className="v">{t('themeV')} · {t(s.theme)}</span>
        </div>
        <div className="setting">
          <span className="k">{t('platform')}</span>
          <span className="v">{tg ? `${tg.platform} · Bot API ${tg.version}` : 'Browser'}</span>
        </div>
        <div className="setting">
          <button className="danger" onClick={s.clearData}>{t('clearData')}</button>
        </div>
      </div>

      <p className="foot-note">Kafe Mekong · Next.js on Vercel</p>
    </section>
  );
}
