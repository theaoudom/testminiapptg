'use client';
import { useRef } from 'react';
import { BY_ID, SIZES, SUGARS, type Temp } from '@/lib/menu';
import { unitPrice, usd, type Line } from '@/lib/cart';
import { useKafe } from './context';
import { Seg, Stepper } from './ui';

export default function ProductSheet({ line, onChange, onClose }: {
  line: Line | null;
  onChange: (l: Line) => void;
  onClose: () => void;
}) {
  const { t, lang } = useKafe();
  // Keep showing the last product while the sheet slides away.
  const last = useRef<Line | null>(null);
  if (line) last.current = line;
  const l = line ?? last.current;
  const p = l ? BY_ID[l.id] : null;

  return (
    <>
      <div className={`backdrop${line ? ' open' : ''}`} onClick={onClose} />
      <div className={`sheet${line ? ' open' : ''}`} role="dialog" aria-modal="true">
        {l && p && (
          <>
            <div className="grab" />
            <div className="hero" style={{ '--tint': p.tint } as React.CSSProperties}><span>{p.emoji}</span></div>
            <div className="info">
              <div className="row"><h2>{p.name[lang]}</h2><span className="price">{usd(unitPrice(l))}</span></div>
              <p>{p.desc[lang]}</p>
            </div>

            {p.sizes && (
              <div className="opt">
                <h4>{t('size')}</h4>
                <Seg
                  value={l.size}
                  onChange={(v) => onChange({ ...l, size: v })}
                  options={SIZES.map((s) => ({
                    v: s.id,
                    label: t(s.id === 'L' ? 'large' : 'regular'),
                    sub: s.delta ? '+' + usd(s.delta) : usd(p.price),
                  }))}
                />
              </div>
            )}

            {p.temps && p.temps.length > 1 && (
              <div className="opt">
                <h4>{t('temp')}</h4>
                <Seg<Temp>
                  value={l.temp}
                  onChange={(v) => onChange({ ...l, temp: v })}
                  options={p.temps.map((x) => ({ v: x, label: (x === 'hot' ? '☕ ' : '🧊 ') + t(x) }))}
                />
              </div>
            )}

            {p.sugar && (
              <div className="opt">
                <h4>{t('sugar')}</h4>
                <Seg value={l.sugar} onChange={(v) => onChange({ ...l, sugar: v })} options={SUGARS.map((x) => ({ v: x, label: x + '%' }))} />
              </div>
            )}

            <div className="opt qty-row">
              <h4 style={{ margin: 0 }}>{t('qty')}</h4>
              <Stepper large value={l.qty} onChange={(d) => onChange({ ...l, qty: Math.min(20, Math.max(1, l.qty + d)) })} />
            </div>
          </>
        )}
      </div>
    </>
  );
}
