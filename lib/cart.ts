// Cart maths shared by the browser and the server (the server recomputes prices itself).
import { BY_ID, KHR_RATE, SIZES, SUGARS, STAMP_GOAL, type Product, type Temp } from './menu';

export interface Line {
  id: string;
  qty: number;
  size: 'R' | 'L' | null;
  temp: Temp | null;
  sugar: number | null;
}

export interface Order {
  no: string;
  ts: number;
  pickup: number;
  note: string;
  total: number;
  items: Line[];
  notified?: boolean;
}

export const usd = (n: number) => '$' + n.toFixed(2);
export const khr = (n: number) => (Math.round((n * KHR_RATE) / 100) * 100).toLocaleString('en-US') + '៛';
export const round2 = (n: number) => Math.round(n * 100) / 100;

export const unitPrice = (l: Line) => BY_ID[l.id].price + (SIZES.find((s) => s.id === l.size)?.delta ?? 0);
export const lineTotal = (l: Line) => unitPrice(l) * l.qty;
export const cartCount = (lines: Line[]) => lines.reduce((a, l) => a + l.qty, 0);
export const cartTotal = (lines: Line[]) => round2(lines.reduce((a, l) => a + lineTotal(l), 0));
export const lineKey = (l: Line) => [l.id, l.size, l.temp, l.sugar].join('|');
export const isDrink = (id: string) => !!BY_ID[id] && BY_ID[id].cat !== 'bakery';
export const drinksIn = (lines: Line[]) => lines.reduce((a, l) => a + (isDrink(l.id) ? l.qty : 0), 0);
export const freeAvailable = (stamps: number, used: number) => Math.floor(stamps / STAMP_GOAL) - used;

export const defaultLine = (p: Product): Line => ({
  id: p.id,
  qty: 1,
  size: p.sizes ? 'R' : null,
  temp: p.temps ? p.temps[p.temps.length - 1] : null,
  sugar: p.sugar ? 50 : null,
});

export function mergeLine(lines: Line[], line: Line): Line[] {
  const k = lineKey(line);
  const i = lines.findIndex((l) => lineKey(l) === k);
  if (i < 0) return [...lines, { ...line }];
  return lines.map((l, j) => (j === i ? { ...l, qty: Math.min(99, l.qty + line.qty) } : l));
}

/** Turn untrusted input (e.g. a request body) into valid cart lines. */
export function sanitizeLines(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return [];
  const out: Line[] = [];
  for (const r of raw.slice(0, 30)) {
    const p = BY_ID[(r as Line)?.id];
    if (!p) continue;
    const v = r as Partial<Line>;
    const qty = Math.min(20, Math.max(1, Math.floor(Number(v.qty) || 1)));
    out.push({
      id: p.id,
      qty,
      size: p.sizes ? (v.size === 'L' ? 'L' : 'R') : null,
      temp: p.temps ? (p.temps.includes(v.temp as Temp) ? (v.temp as Temp) : p.temps[p.temps.length - 1]) : null,
      sugar: p.sugar ? (SUGARS.includes(Number(v.sugar)) ? Number(v.sugar) : 50) : null,
    });
  }
  return out;
}
