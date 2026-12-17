// Browser-side helpers around the Telegram Mini App SDK, with fallbacks for a normal browser.
import type { TelegramWebApp } from '@/types/telegram';

export function getTg(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  const tg = window.Telegram?.WebApp;
  return tg && tg.platform && tg.platform !== 'unknown' ? tg : null;
}

/** The SDK script is loaded by the layout; wait briefly in case it is still executing. */
export async function waitForTg(timeoutMs = 1500): Promise<TelegramWebApp | null> {
  const start = Date.now();
  while (typeof window !== 'undefined' && !window.Telegram && Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, 50));
  }
  return getTg();
}

export const can = (v: string) => {
  const tg = getTg();
  return !!tg && tg.isVersionAtLeast(v);
};

export const haptic = {
  tap: () => can('6.1') && getTg()!.HapticFeedback.impactOccurred('light'),
  select: () => can('6.1') && getTg()!.HapticFeedback.selectionChanged(),
  success: () => can('6.1') && getTg()!.HapticFeedback.notificationOccurred('success'),
  warn: () => can('6.1') && getTg()!.HapticFeedback.notificationOccurred('warning'),
  error: () => can('6.1') && getTg()!.HapticFeedback.notificationOccurred('error'),
};

export const askConfirm = (msg: string): Promise<boolean> =>
  can('6.2') ? new Promise((res) => getTg()!.showConfirm(msg, res)) : Promise.resolve(window.confirm(msg));

/** CloudStorage syncs across the user's devices; localStorage is the browser fallback. */
export const store = {
  async get<V>(key: string, fallback: V): Promise<V> {
    try {
      const raw = can('6.9')
        ? await new Promise<string | undefined>((res, rej) => getTg()!.CloudStorage.getItem(key, (e, v) => (e ? rej(e) : res(v))))
        : localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as V) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    const raw = JSON.stringify(value);
    try { localStorage.setItem(key, raw); } catch { /* ignore */ }
    if (can('6.9')) getTg()!.CloudStorage.setItem(key, raw);
  },
  clear(keys: string[]) {
    keys.forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
    if (can('6.9')) getTg()!.CloudStorage.removeItems(keys);
  },
};
