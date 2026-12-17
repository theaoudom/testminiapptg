'use client';
import { createContext, useContext } from 'react';
import type { Lang } from '@/lib/menu';
import type { Line, Order } from '@/lib/cart';
import type { T } from '@/lib/i18n';
import type { TgUser } from '@/types/telegram';

export type View = 'menu' | 'orders' | 'profile' | 'cart' | 'success';
export const TABS: View[] = ['menu', 'orders', 'profile'];

export interface KafeState {
  inTG: boolean;
  user: TgUser | null;
  lang: Lang;
  theme: 'light' | 'dark';
  view: View;
  cart: Line[];
  favs: string[];
  orders: Order[];
  stamps: { n: number; used: number };
  pickup: number;
  note: string;
  lastOrder: Order | null;
  t: T;

  go: (v: View) => void;
  setLang: (l: Lang) => void;
  setPickup: (n: number) => void;
  setNote: (s: string) => void;
  openProduct: (id: string) => void;
  quickAdd: (id: string) => void;
  toggleFav: (id: string) => void;
  changeLineQty: (index: number, delta: number) => void;
  clearCart: () => void;
  reorder: (o: Order) => void;
  clearData: () => void;
  toast: (msg: string) => void;
}

export const KafeContext = createContext<KafeState | null>(null);

export function useKafe(): KafeState {
  const ctx = useContext(KafeContext);
  if (!ctx) throw new Error('useKafe must be used inside <KafeApp>');
  return ctx;
}

export function displayName(s: Pick<KafeState, 'user' | 't'>) {
  return s.user ? [s.user.first_name, s.user.last_name].filter(Boolean).join(' ') : s.t('guest');
}

export function Avatar() {
  const s = useKafe();
  const name = displayName(s);
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="avatar">
      {s.user?.photo_url ? <img src={s.user.photo_url} alt="" /> : initials}
    </div>
  );
}
