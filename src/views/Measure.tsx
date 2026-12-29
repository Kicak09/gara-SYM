import { useEffect, useRef, useState } from 'react';
import type { ModuleId, ToolSizeKey } from '../types';
import { FASTENER_BY_KEY, fastenersOf, parseSize } from '../data/fasteners';
import { MODULE_BY_ID } from '../data/procedures';
import { go, useApp } from '../hooks/app';
import { calm, useInsets, useStage } from '../three/stage';
import { HowTo, SizeEditor, SizeLeads } from '../components/fields';
import { ViewButtons } from '../components/ViewButtons';
import { Icon } from '../components/ui';

/** Jedna śruba z bliska: gdzie jest, jak przyłożyć suwmiarkę i gdzie wpisać wynik. */
export function Measure({ k, job }: { k: ToolSizeKey; job?: ModuleId }) {
  const { state } = useApp();
  const { stage, mod: three, status } = useStage();
  const sheet = useRef<HTMLElement>(null), [up, setOpen] = useState(false), open = up || status === 'none', [playing, setPlaying] = useState(false);
  const f = FASTENER_BY_KEY[k], from = job && f.jobs.includes(job) ? job : f.jobs[0]!, v = state.toolSizes[k];
  const list = job ? fastenersOf(from) : [], left = list.filter((x) => x !== f && !state.toolSizes[x.key]), next = left.find((x) => list.indexOf(x) > list.indexOf(f)) ?? left[0];
  const back = job ? `praca/${job}` : 'ustawienia/klucze';
  useInsets(sheet, 72);
  useEffect(() => {
    if (!stage || !three) return;
    stage.wear([], []); stage.onTime = (_t, _d, on) => setPlaying(on);
    const s = three.measureScene(k, from); if (s) stage.show(s.scene, s.before, { play: !calm() });
    return () => { stage.onTime = null; };
  }, [stage, three, k, from]);
  return (
    <>
      <header className="hud-top pointer-events-none fixed inset-x-0 top-0 z-20 p-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="flex items-start gap-2 *:pointer-events-auto">
          <button type="button" className="hud-btn" onClick={() => go(back)}><Icon name="back" />{job ? 'Przygotowanie' : 'Ustawienia'}</button>
          <span className="pointer-events-none! flex-1" /><ViewButtons />
        </div>
      </header>
      <section ref={sheet} className="sheet" data-open={open} style={{ '--sheet-safe': 'env(safe-area-inset-bottom)' } as React.CSSProperties} aria-label="Pomiar">
        <div className="flex items-start gap-2 p-4 pb-2">
          <h1 className="flex-1 text-2xl">{f.label}</h1>
          <button type="button" className="sheet-grab hud-btn" aria-expanded={open} aria-label={open ? 'Zwiń opis' : 'Rozwiń opis'} onClick={() => setOpen(!open)}><Icon name={open ? 'down' : 'up'} className="size-5" /></button>
        </div>
        <div className="sheet-scroll space-y-5">
          {f.hidden && <p className="text-mute">{f.hidden} Zmierzysz ją dopiero w trakcie pracy „{MODULE_BY_ID[from].short}”.</p>}
          {f.note && <p>{f.note}</p>}
          <SizeEditor key={k} k={k} />
          <div><h2 className="mb-2 text-xl">Jak zmierzyć</h2><HowTo drive={v ? parseSize(f, v).drive : f.drive} /></div>
          <SizeLeads k={k} />
        </div>
        <div className="flex gap-2 border-t border-line p-3">
          {stage && <button type="button" className="btn btn-quiet min-h-14 px-4" onClick={() => (playing ? stage.pause() : stage.resume())}><Icon name={playing ? 'pause' : 'replay'} className="size-5" />{playing ? 'Pauza' : 'Powtórz'}</button>}
          {next && job
            ? <button type="button" className="btn btn-main min-h-14 flex-1 text-lg" onClick={() => go(`zmierz/${next.key}/${job}`)}>Następna śruba<Icon name="next" /></button>
            : <button type="button" className="btn btn-main min-h-14 flex-1 text-lg" onClick={() => go(back)}>Gotowe</button>}
        </div>
      </section>
    </>
  );
}
