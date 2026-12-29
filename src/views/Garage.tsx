import { useEffect, useRef, useState } from 'react';
import type { ModuleDef } from '../types';
import { MODULES } from '../data/procedures';
import { partOf, type PartInfo } from '../data/parts';
import { ADDON_BY_ID } from '../data/addons';
import { wearing } from '../engine/addons';
import { isLeaking, isRearModule, rearModuleMode } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { useInsets, useStage } from '../three/stage';
import { Icon, Note, Segmented } from '../components/ui';
import { ViewButtons } from '../components/ViewButtons';

const HOME = { t: [0.02, 0.56, 0] as [number, number, number], az: 34, el: 11, d: 3.35 };

export function Garage() {
  const { state } = useApp();
  const { stage, status } = useStage();
  const sheet = useRef<HTMLElement>(null);
  const [kind, setKind] = useState<ModuleDef['kind']>('repair');
  const [part, setPart] = useState<PartInfo | null>(null);
  useInsets(sheet, 72);
  useEffect(() => {
    if (!stage) return;
    const w = wearing(state.addons); stage.wear(w.on, w.off);
  }, [stage, state.addons]);
  useEffect(() => {
    if (!stage) return;
    stage.rest(HOME);
    stage.onPick = (node) => { const p = node ? partOf(node) : null; setPart(p); stage.highlight(p && node ? Object.keys(stage.rig.nodes).filter((n) => partOf(n) === p && !n.startsWith('x:')) : []); };
    return () => { stage.onPick = null; stage.highlight([]); };
  }, [stage]);
  const close = () => { setPart(null); stage?.highlight([]); };
  const jobs = MODULES.filter((m) => m.kind === kind);

  return (
    <>
      <header className="hud-top pointer-events-none fixed inset-x-0 top-(--nav-top) z-10 flex items-start justify-between gap-3 p-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
        <div><h1 className="hud-text text-4xl">Wolf 125</h1><p className="hud-text">SB125Ni, 2012</p></div>
        <ViewButtons />
      </header>
      <section ref={sheet} className="sheet" aria-label="Praca w garażu">
        {part ? (
          <div className="sheet-scroll pt-4">
            <div className="flex items-start gap-3"><div className="flex-1"><h2 className="text-3xl">{part.name}</h2><p className="text-mute">{part.en}</p></div>
              <button type="button" className="hud-btn" aria-label="Zamknij" onClick={close}><Icon name="close" /></button></div>
            <p className="mt-2 max-w-prose">{part.text}</p>
            <div className="mt-4 grid gap-2">
              {part.jobs.map(([m, label]) => <button key={m + label} type="button" className="btn btn-main justify-between" onClick={() => go(`praca/${m}`)}>{label}<Icon name="play" className="size-5" /></button>)}
              {part.addons && <button type="button" className="btn btn-quiet justify-between" onClick={() => go(`dodatki/${part.addons![0]}`)}>Dodatki: {part.addons.map((a) => ADDON_BY_ID[a]!.name.toLowerCase()).slice(0, 2).join(', ')}<Icon name="next" className="size-5" /></button>}
            </div>
          </div>
        ) : (
          <>
            <div className="p-4 pb-3"><Segmented<ModuleDef['kind']> label="Rodzaj pracy" value={kind} onChange={setKind} options={[{ id: 'repair', label: 'Naprawy' }, { id: 'care', label: 'Pielęgnacja' }]} /></div>
            <div className="sheet-scroll">
              {status === 'none' && <Note tone="warn"><p>Ten telefon nie wyświetla grafiki 3D. Instrukcje działają normalnie, z rysunkami zamiast modelu.</p></Note>}
              {state.redFlags.map((f) => (
                <button key={f.id} type="button" onClick={() => go(`dziennik/${encodeURIComponent(f.id)}`)} className="mb-2 flex min-h-14 w-full items-center gap-3 rounded-lg border border-stop bg-stop/12 px-4 py-2 text-left">
                  <Icon name="flag" className="text-stop" /><span className="flex-1"><strong className="block text-stop">{f.label}</strong>Notatka dla mechanika</span></button>
              ))}
              <ul className="divide-y divide-line">
                {jobs.map((m) => {
                  const p = state.progress[m.id], drum = isRearModule(m.id) && rearModuleMode(state.profile.rear) === 'info_only', started = state.lastStep[m.id], at = m.steps.findIndex((s) => s.id === started);
                  return (
                    <li key={m.id}><button type="button" onClick={() => go(`praca/${m.id}`)} className="flex min-h-16 w-full items-center gap-3 py-2 text-left active:bg-raised">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-wolf text-wolf">{p.finishedAt ? <Icon name="check" className="size-5 text-ok" /> : <Icon name="play" className="size-5" />}</span>
                      <span className="min-w-0 flex-1"><span className="block font-head text-xl leading-tight">{m.title}</span>
                        <span className="text-base text-mute">{drum ? 'Tył: bęben, ta praca Cię nie dotyczy' : m.id === 'pads_front' && isLeaking(state) ? 'Najpierw napraw cieknącą lagę' : p.finishedAt ? 'Zrobione przy motocyklu' : at > 0 ? `Oglądasz krok ${at + 1} z ${m.steps.length}` : `${m.steps.length} kroków`}</span></span>
                    </button></li>
                  );
                })}
              </ul>
              <button type="button" className="btn btn-quiet mt-3 w-full justify-between" onClick={() => go('serwis')}>Więcej napraw z serwisówek<Icon name="next" className="size-5" /></button>
              {status === 'ready' && <p className="pt-3 text-base text-mute">Dotknij części motocykla, żeby dowiedzieć się, co to jest i co się przy niej robi.</p>}
            </div>
          </>
        )}
      </section>
    </>
  );
}
