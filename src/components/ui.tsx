import { useEffect, useState, type ReactNode } from 'react';

const PATHS: Record<string, string> = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  lock: 'M7 11V8a5 5 0 0110 0v3M5.5 11h13v9h-13z',
  flag: 'M6 21V4h11l-2.5 4L17 12H6',
  camera: 'M4 8h4l1.5-2.5h5L16 8h4v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  wrench: 'M14.5 6.5a4 4 0 00-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 005-5.3l-2.6 2.6-2.5-.7-.7-2.5z',
  bag: 'M4 9h16v11H4zM9 9V5h6v4M4 14h16',
  gauge: 'M4 18a8 8 0 1116 0M12 18l4-6',
  bike: 'M6 18a3 3 0 100-6 3 3 0 000 6zM18 18a3 3 0 100-6 3 3 0 000 6zM6 15l4-6h5l3 6M9 15h5l1-6M14 6h3',
  parts: 'M12 4v16M4 12h16M7 7l10 10M17 7L7 17',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  replay: 'M5 12a7 7 0 107-7H8M11 2L8 5l3 3',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  target: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v3M12 18v3M3 12h3M18 12h3',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  sliders: 'M4 7h8M16 7h4M4 17h4M12 17h8M14 4.5v5M10 14.5v5',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  quiz: 'M9 9a3 3 0 115 2c-1.5 1-2 1.5-2 3M12 18h.01',
  link: 'M9 15l6-6M8 8h8v8',
  garage: 'M4 20V9l8-5 8 5v11M7 20v-8h10v8M7 16h10',
  book: 'M5 4h11l3 3v13H5zM8 10h8M8 14h8',
};
export const Icon = ({ name, className = 'size-6' }: { name: keyof typeof PATHS | string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);

export type Tone = 'ok' | 'warn' | 'stop' | 'plain';
const TONE: Record<Tone, string> = {
  ok: 'border-ok text-ok', warn: 'border-warn text-warn', stop: 'border-stop text-stop', plain: 'border-line text-mute',
};
export const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`inline-block rounded border px-1.5 py-0.5 text-sm font-semibold leading-tight ${TONE[tone]}`}>{children}</span>
);

const NOTE: Record<Exclude<Tone, 'plain'>, string> = {
  ok: 'border-ok bg-ok/10', warn: 'border-warn bg-warn/10', stop: 'border-stop bg-stop/12',
};
export const Note = ({ tone, title, children }: { tone: Exclude<Tone, 'plain'>; title?: string; children: ReactNode }) => (
  <div className={`rounded-md border p-3 ${NOTE[tone]}`}>
    {title && <p className={`font-semibold ${TONE[tone].split(' ')[1]}`}>{title}</p>}
    {children}
  </div>
);

/** Duży wiersz z ptaszkiem, wygodny w rękawiczce. */
export const CheckRow = ({ checked, onChange, children, sub }: { checked: boolean; onChange: () => void; children: ReactNode; sub?: ReactNode }) => (
  <button type="button" role="checkbox" aria-checked={checked} onClick={onChange}
    className={`flex min-h-14 w-full items-center gap-3 rounded-md border px-3 py-2 text-left leading-snug ${checked ? 'border-ok/60 bg-ok/10' : 'border-line bg-raised active:bg-line'}`}>
    <span className={`grid size-8 shrink-0 place-items-center rounded border-2 ${checked ? 'border-ok bg-ok text-bg' : 'border-mute'}`}>{checked && <Icon name="check" className="size-6" />}</span>
    <span className="min-w-0"><span className="block">{children}</span>{sub && <span className="block text-base text-mute">{sub}</span>}</span>
  </button>
);

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-lg bg-bg p-1 ring-1 ring-line">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}
          className={`min-h-12 min-w-min flex-1 basis-0 rounded-md px-2 text-center font-semibold leading-tight ${value === o.id ? 'bg-wolf text-bg' : 'text-ink active:bg-raised'}`}>{o.label}</button>
      ))}
    </div>
  );
}

/** Akcja nieodwracalna wymaga drugiego dotknięcia. */
export function ConfirmButton({ label, confirmLabel, onConfirm, className = 'btn btn-quiet' }: { label: string; confirmLabel: string; onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return <button type="button" className={armed ? 'btn btn-stop' : className} onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}>{armed ? confirmLabel : label}</button>;
}

export const PageTitle = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => (
  <header className="mb-5"><h1 className="text-4xl">{children}</h1>{sub && <p className="mt-1 max-w-prose text-mute">{sub}</p>}</header>
);
