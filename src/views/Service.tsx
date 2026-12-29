import { useEffect, useRef } from 'react';
import type { ManualGroup } from '../types';
import { GROUPS, LEVEL, MANUAL_JOBS } from '../data/procedures/manual';
import { workableModules } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { useInsets, useStage } from '../three/stage';
import { Icon, Note } from '../components/ui';
import { ViewButtons } from '../components/ViewButtons';

/** Miejsce, na które patrzy kamera, gdy otwarty jest dany dział. */
const LOOK: Record<ManualGroup, { t: [number, number, number]; az: number; el: number; d: number }> = {
  service: { t: [0.05, 0.55, 0], az: 28, el: 12, d: 1.9 }, electrics: { t: [0.1, 0.75, 0], az: 148, el: 16, d: 2.3 }, controls: { t: [0.35, 0.85, 0], az: 40, el: 20, d: 1.8 },
  chassis: { t: [-0.35, 0.42, 0], az: 22, el: 8, d: 2.2 }, brakes: { t: [0.5, 0.45, 0], az: 40, el: 10, d: 2 }, engine: { t: [0.07, 0.43, 0], az: 20, el: 8, d: 1.35 },
};
const isGroup = (x?: string): x is ManualGroup => GROUPS.some((g) => g.id === x);

/** Osobna zakładka na prace z serwisówek, żeby nie mieszały się z podstawowymi. */
export function Service({ sub }: { sub?: string }) {
  const { state } = useApp();
  const { stage, status } = useStage();
  const sheet = useRef<HTMLElement>(null), chips = useRef<HTMLDivElement>(null);
  const group: ManualGroup = isGroup(sub) ? sub : 'service';
  useInsets(sheet, 72);
  useEffect(() => { stage?.wear([], []); }, [stage]);
  useEffect(() => { stage?.rest(LOOK[group]); chips.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [stage, group]);
  const allowed = workableModules(state.profile.rear), jobs = MANUAL_JOBS.filter((m) => m.group === group);

  return (
    <>
      <header className="hud-top pointer-events-none fixed inset-x-0 top-(--nav-top) z-10 flex items-start justify-between gap-3 p-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
        <div><h1 className="hud-text text-4xl">Serwis</h1><p className="hud-text">{MANUAL_JOBS.length} prac krok po kroku</p></div>
        <ViewButtons />
      </header>
      <section ref={sheet} className="sheet" aria-label="Naprawy z serwisówek">
        <div ref={chips} className="flex shrink-0 gap-2 overflow-x-auto p-4 pb-3" role="group" aria-label="Dział">
          {GROUPS.map((g) => <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => go(`serwis/${g.id}`)} className={`min-h-12 shrink-0 rounded-full border px-4 font-semibold ${group === g.id ? 'border-wolf bg-wolf text-bg' : 'border-line bg-raised'}`}>{g.label}</button>)}
        </div>
        <div className="sheet-scroll">
          {status === 'none' && <Note tone="warn"><p>Ten telefon nie wyświetla grafiki 3D. Opisy kroków działają normalnie.</p></Note>}
          {group === 'engine' && <Note tone="warn"><p>Wnętrze silnika w modelu to typowy układ, a nie pomiar Twojego. Kolejność prac jest z serwisówek, kształty części mogą się różnić.</p></Note>}
          <ul className="divide-y divide-line">
            {jobs.map((m) => {
              const p = state.progress[m.id], at = m.steps.findIndex((s) => s.id === state.lastStep[m.id]), off = !allowed.includes(m.id);
              return (
                <li key={m.id}><button type="button" onClick={() => go(`praca/${m.id}`)} className="flex min-h-16 w-full items-center gap-3 py-2 text-left active:bg-raised">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-wolf text-wolf">{p.finishedAt ? <Icon name="check" className="size-5 text-ok" /> : <Icon name="play" className="size-5" />}</span>
                  <span className="min-w-0 flex-1"><span className="block font-head text-xl leading-tight">{m.title}</span>
                    <span className="text-base text-mute">{off ? 'Tył: bęben, ta praca Cię nie dotyczy' : <><span className={m.level === 4 ? 'text-warn' : ''}>{LEVEL[m.level!]}</span>{p.finishedAt ? ', zrobione przy motocyklu' : at > 0 ? `, oglądasz krok ${at + 1} z ${m.steps.length}` : `, ${m.steps.length} kroków`}</>}</span></span>
                </button></li>
              );
            })}
          </ul>
          <details className="mt-2 rounded-lg border border-line">
            <summary className="flex min-h-14 items-center px-4 font-semibold">Czego tu nie ma</summary>
            <ul className="space-y-2 px-4 pb-4 text-mute">
              <li>Chłodzenia cieczą, gaźnika i tylnego bębna. Opisują je instrukcje innych wersji.</li>
              <li>Prac na maszynach: szlifu cylindra, gniazd i prowadnic zaworów, prasowania wału.</li>
              <li>Wymiany tłoczków w zacisku. Nie opisuje jej żadna z instrukcji.</li>
            </ul>
          </details>
          <p className="pt-3 text-base text-mute">Dla Twojego kodu PD nie ma publicznej serwisówki. Prace opisują instrukcje SB 250 Ni i Wolf 125 PA12B, więc każdą liczbę potwierdź na swoim motocyklu.</p>
        </div>
      </section>
    </>
  );
}
