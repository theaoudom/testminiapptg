'use client';
import { Icon } from './icons';
import { haptic } from '@/lib/telegram-client';

interface SegOption<V> { v: V; label: React.ReactNode; sub?: string }

export function Seg<V extends string | number>({ options, value, onChange }: {
  options: SegOption<V>[];
  value: V | null;
  onChange: (v: V) => void;
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          className={o.v === value ? 'on' : ''}
          onClick={() => { haptic.select(); onChange(o.v); }}
        >
          {o.label}
          {o.sub && <small>{o.sub}</small>}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ value, onChange, large }: { value: number; onChange: (d: number) => void; large?: boolean }) {
  return (
    <div className={`stepper${large ? ' lg' : ''}`}>
      <button type="button" aria-label="Decrease" onClick={() => { haptic.select(); onChange(-1); }}><Icon.minus /></button>
      <span>{value}</span>
      <button type="button" aria-label="Increase" onClick={() => { haptic.select(); onChange(1); }}><Icon.plus /></button>
    </div>
  );
}

export function Empty({ icon, title, sub, action }: { icon: string; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="empty" style={{ gridColumn: '1 / -1' }}>
      <div className="big">{icon}</div>
      <strong>{title}</strong>
      {sub}
      {action && <div>{action}</div>}
    </div>
  );
}
