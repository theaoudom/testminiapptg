'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BY_ID, type Lang } from '@/lib/menu';
import {
  cartCount, cartTotal, defaultLine, drinksIn, mergeLine, unitPrice, usd,
  type Line, type Order,
} from '@/lib/cart';
import { translator } from '@/lib/i18n';
import { askConfirm, can, getTg, haptic, store, waitForTg } from '@/lib/telegram-client';
import type { TgUser } from '@/types/telegram';
import { KafeContext, TABS, type KafeState, type View } from './context';
import { Icon } from './icons';
import MenuView from './MenuView';
import ProductSheet from './ProductSheet';
import CartView from './CartView';
import SuccessView from './SuccessView';
import OrdersView from './OrdersView';
import ProfileView from './ProfileView';

interface MainAction { text: string; run: () => void }

export default function KafeApp() {
  const [ready, setReady] = useState(false);
  const [inTG, setInTG] = useState(false);
  const [user, setUser] = useState<TgUser | null>(null);
  const [lang, setLang] = useState<Lang>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [view, setView] = useState<View>('menu');
  const [cart, setCart] = useState<Line[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stamps, setStamps] = useState({ n: 0, used: 0 });
  const [pickup, setPickup] = useState(20);
  const [note, setNote] = useState('');
  const [sheet, setSheet] = useState<Line | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const t = useMemo(() => translator(lang), [lang]);

  /* ---------- Boot: Telegram + saved data ---------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const tg = await waitForTg();
      if (tg) {
        tg.ready();
        tg.expand();
        if (can('7.7')) tg.disableVerticalSwipes();
        setInTG(true);
        setUser(tg.initDataUnsafe.user ?? null);
      }
      const u = tg?.initDataUnsafe.user;
      const [l, c, f, o, s] = await Promise.all([
        store.get<Lang>('lang', u?.language_code === 'km' ? 'km' : 'en'),
        store.get<Line[]>('cart', []),
        store.get<string[]>('favs', []),
        store.get<Order[]>('orders', []),
        store.get('stamps', { n: 0, used: 0 }),
      ]);
      if (cancelled) return;
      setLang(l === 'km' ? 'km' : 'en');
      setCart(c.filter((x) => BY_ID[x.id]));
      setFavs(f.filter((id) => BY_ID[id]));
      setOrders(o);
      setStamps(s);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  /* ---------- Theme follows Telegram (or the OS in a browser) ---------- */
  useEffect(() => {
    if (!ready) return;
    const tg = getTg();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = tg ? tg.colorScheme === 'dark' : mq.matches;
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      setTheme(dark ? 'dark' : 'light');
      const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
      if (tg && can('6.9')) { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); }
      if (tg && can('7.10')) tg.setBottomBarColor(bg);
    };
    apply();
    if (tg) { tg.onEvent('themeChanged', apply); return () => tg.offEvent('themeChanged', apply); }
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [ready]);

  /* ---------- Persist ---------- */
  useEffect(() => { if (ready) store.set('cart', cart); }, [cart, ready]);
  useEffect(() => { if (ready) store.set('favs', favs); }, [favs, ready]);
  useEffect(() => { if (ready) store.set('orders', orders); }, [orders, ready]);
  useEffect(() => { if (ready) store.set('stamps', stamps); }, [stamps, ready]);
  useEffect(() => { if (ready) store.set('lang', lang); document.documentElement.lang = lang; }, [lang, ready]);

  /* ---------- Actions ---------- */
  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastOn(false), 1600);
  }, []);

  const go = useCallback((v: View) => {
    if (TABS.includes(v)) haptic.select();
    setView(v);
    window.scrollTo({ top: 0 });
  }, []);

  const closeSheet = useCallback(() => setSheet(null), []);

  const goBack = useCallback(() => {
    if (sheet) return closeSheet();
    if (view !== 'menu') go('menu');
  }, [sheet, view, closeSheet, go]);

  const addFromSheet = useCallback(() => {
    if (!sheet) return;
    setCart((c) => mergeLine(c, sheet));
    haptic.success();
    toast(t('added', { name: BY_ID[sheet.id].name[lang] }));
    setSheet(null);
  }, [sheet, toast, t, lang]);

  const placeOrder = useCallback(async () => {
    if (!cart.length || busy) return;
    if (!(await askConfirm(t('confirmPlace', { p: usd(cartTotal(cart)) })))) return;
    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ initData: getTg()?.initData ?? '', items: cart, pickup, note, lang }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) throw new Error(data.error || t('orderFailed'));
      const order = data.order;
      setOrders((o) => [order, ...o].slice(0, 8)); // keep CloudStorage values small (4 KB limit)
      setStamps((s) => ({ ...s, n: s.n + drinksIn(order.items) }));
      setCart([]);
      setNote('');
      setLastOrder(order);
      haptic.success();
      go('success');
    } catch (e) {
      haptic.error();
      toast((e as Error).message || t('orderFailed'));
    } finally {
      setBusy(false);
    }
  }, [cart, busy, pickup, note, lang, t, go, toast]);

  const state: KafeState = {
    inTG, user, lang, theme, view, cart, favs, orders, stamps, pickup, note, lastOrder, t,
    go,
    setLang,
    setPickup,
    setNote,
    toast,
    openProduct: (id) => { haptic.tap(); setSheet(defaultLine(BY_ID[id])); },
    quickAdd: (id) => {
      setCart((c) => mergeLine(c, defaultLine(BY_ID[id])));
      haptic.success();
      toast(t('added', { name: BY_ID[id].name[lang] }));
    },
    toggleFav: (id) => { haptic.tap(); setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])); },
    changeLineQty: (i, d) =>
      setCart((c) => c.map((l, j) => (j === i ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0)),
    clearCart: async () => {
      if (await askConfirm(t('confirmClear'))) { haptic.warn(); setCart([]); }
    },
    reorder: (o) => {
      setCart((c) => o.items.filter((l) => BY_ID[l.id]).reduce(mergeLine, c));
      haptic.success();
      toast(t('reordered'));
      go('cart');
    },
    clearData: async () => {
      if (!(await askConfirm(t('confirmData')))) return;
      setCart([]); setFavs([]); setOrders([]); setStamps({ n: 0, used: 0 });
      store.clear(['cart', 'favs', 'orders', 'stamps']);
      haptic.warn();
      toast(t('cleared'));
    },
  };

  /* ---------- Main button (Telegram native, or an in-page stand-in) ---------- */
  let main: MainAction | null = null;
  if (sheet) main = { text: t('add', { p: usd(unitPrice(sheet) * sheet.qty) }), run: addFromSheet };
  else if (view === 'cart') main = cart.length ? { text: t('place', { p: usd(cartTotal(cart)) }), run: placeOrder } : null;
  else if (view === 'success') main = { text: t('backMenu'), run: () => go('menu') };
  else if (cart.length) main = { text: t('viewOrder', { n: cartCount(cart), p: usd(cartTotal(cart)) }), run: () => go('cart') };

  const mainRef = useRef<MainAction | null>(null);
  const backRef = useRef(goBack);
  useEffect(() => { mainRef.current = main; backRef.current = goBack; });

  useEffect(() => {
    const tg = getTg();
    if (!inTG || !tg) return;
    const onMain = () => mainRef.current?.run();
    const onBack = () => backRef.current();
    tg.MainButton.onClick(onMain);
    if (can('6.1')) tg.BackButton.onClick(onBack);
    return () => {
      tg.MainButton.offClick(onMain);
      if (can('6.1')) tg.BackButton.offClick(onBack);
    };
  }, [inTG]);

  const mainText = main?.text ?? null;
  useEffect(() => {
    const tg = getTg();
    if (!inTG || !tg) return;
    if (mainText) {
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      tg.MainButton.setParams({ text: mainText, color: accent, text_color: '#ffffff', is_visible: true, is_active: !busy });
      if (busy) tg.MainButton.showProgress(false); else tg.MainButton.hideProgress();
    } else {
      tg.MainButton.hide();
    }
    if (can('6.1')) { if (sheet || view !== 'menu') tg.BackButton.show(); else tg.BackButton.hide(); }
  }, [inTG, mainText, busy, theme, sheet, view]);

  // Escape = back, for browser testing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') backRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!ready) return null;

  const showFakeMain = !inTG && !!main;
  const classes = [
    'app',
    lang === 'km' && 'lang-km',
    !TABS.includes(view) && 'no-tabbar',
    sheet && 'sheet-open',
    showFakeMain && 'has-fake-main',
  ].filter(Boolean).join(' ');

  return (
    <KafeContext.Provider value={state}>
      <div className={classes}>
        {view === 'menu' && <MenuView />}
        {view === 'orders' && <OrdersView />}
        {view === 'profile' && <ProfileView />}
        {view === 'cart' && <CartView />}
        {view === 'success' && <SuccessView />}

        <nav className="tabbar">
          {([
            ['menu', Icon.cup],
            ['orders', Icon.receipt],
            ['profile', Icon.user],
          ] as const).map(([v, Ico]) => (
            <button key={v} className={view === v ? 'on' : ''} onClick={() => go(v)}>
              <Ico />
              <span>{t(v)}</span>
            </button>
          ))}
        </nav>

        <ProductSheet line={sheet} onChange={setSheet} onClose={closeSheet} />

        {showFakeMain && (
          <button className="fake-main" type="button" disabled={busy} onClick={() => main?.run()}>
            {main?.text}
          </button>
        )}
        <div className={`toast${toastOn ? ' show' : ''}`}>{toastMsg}</div>
      </div>
    </KafeContext.Provider>
  );
}
