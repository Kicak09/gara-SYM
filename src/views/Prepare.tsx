import { useEffect, useRef, useState } from 'react';
import type { ModuleDef } from '../types';
import { listOf } from '../data/procedures';
import { toolFor, sizeText } from '../data/fasteners';
import { TOOL_CATEGORIES, type ToolItem } from '../data/tools';
import { completeness, prepare, stepOfMeasure } from '../engine/prepare';
import { moduleNotice } from '../engine/rules';
import { resolveSpec } from '../data/specs';
import { go, useApp } from '../hooks/app';
import { useInsets, useStage } from '../three/stage';
import { FastenerRow, SpecCard } from '../components/fields';
import { ViewButtons } from '../components/ViewButtons';
import { CheckRow, Icon, Note } from '../components/ui';

const NEED: Record<string, string> = { tools: 'Niezbędne narzędzia', chem: 'Chemia i płyny', safety: 'Miejsce i ochrona', parts: 'Części do kupienia' };

/** Ekran przed każdą pracą: co mieć, co zmierzyć i czego jeszcze nie wiadomo. */
export function Prepare({ mod }: { mod: ModuleDef }) {
  const { state } = useApp();
  const { stage, mod: three, status } = useStage();
  const sheet = useRef<HTMLElement>(null), [up, setOpen] = useState(false), open = up || status === 'none';
  const p = prepare(mod.id), c = completeness(state, [mod.id]), notice = moduleNotice(state, mod.id);
  const seen = mod.steps.findIndex((s) => s.id === state.lastStep[mod.id]);
  const todo = p.fasteners.filter((f) => !state.toolSizes[f.key]), rows = [...todo.filter((f) => !f.hidden), ...todo.filter((f) => f.hidden), ...p.fasteners.filter((f) => state.toolSizes[f.key])];
  const early = todo.filter((f) => !f.hidden).length;
  useInsets(sheet, 72);
  useEffect(() => {
    if (!stage || !three) return;
    stage.wear([], []);
    const first = p.fasteners.find((f) => !f.hidden) ?? p.fasteners[0], at = first && three.placeOf(first.key, mod.id), v = at?.view ?? three.sceneFor(mod.id, 0).scene.views[0]![1];
    stage.rest({ t: [0, 0.55, 0], az: v.az, el: Math.max(6, Math.min(28, v.el)), d: 3.3 });
    stage.highlight(p.fasteners.flatMap((f) => f.nodes));
    return () => stage.highlight([]);
  }, [stage, three, mod.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = (i: number) => go(`praca/${mod.id}/podglad/${mod.steps[i]!.id}`);
  return (
    <>
      <header className="hud-top pointer-events-none fixed inset-x-0 top-0 z-20 p-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="flex items-start gap-2 *:pointer-events-auto">
          <button type="button" className="hud-btn" onClick={() => go(listOf(mod))}><Icon name="back" />{mod.kind === 'manual' ? 'Serwis' : 'Garaż'}</button>
          <span className="pointer-events-none! flex-1" /><ViewButtons />
        </div>
      </header>
      <section ref={sheet} className="sheet" data-open={open} style={{ '--sheet-safe': 'env(safe-area-inset-bottom)' } as React.CSSProperties} aria-label="Przygotowanie do pracy">
        <div className="flex items-start gap-2 p-4 pb-2">
          <div className="flex-1"><p className="text-base text-wolf">Zanim zaczniesz</p><h1 className="text-2xl">{mod.title}</h1></div>
          <button type="button" className="sheet-grab hud-btn" aria-expanded={open} aria-label={open ? 'Zwiń listę' : 'Rozwiń listę'} onClick={() => setOpen(!open)}><Icon name={open ? 'down' : 'up'} className="size-5" /></button>
        </div>
        <div className="sheet-scroll space-y-6">
          <div className="max-w-prose space-y-2">
            <p>{mod.intro}</p>
            {mod.shop && (mod.level === 4 ? <Note tone="warn"><p>{mod.shop}</p></Note> : <p>{mod.shop}</p>)}
            {mod.basis && <p className="text-base text-mute">Podstawa: {mod.basis}.</p>}
          </div>
          {notice.level !== 'ok' && <Note tone={notice.level === 'block' ? 'stop' : 'warn'}>{notice.reasons.map((r) => <p key={r}>{r}</p>)}</Note>}

          <ToolSection title={NEED.tools!} items={p.need.tools} mod={mod} />

          {rows.length > 0 && (
            <section>
              <h2 className="text-xl">Dobierz klucze</h2>
              <p className="mb-2 text-base text-mute">{todo.length === 0 ? 'Wszystkie rozmiary masz zapisane.' : `${early > 0 ? 'Zmierz łby, które świecą na modelu.' : 'Te łby odsłonisz dopiero w trakcie pracy.'} Dotknij pozycji, żeby zobaczyć, jak to zrobić.`}</p>
              <div className="space-y-2">{rows.map((f) => <FastenerRow key={f.key} k={f.key} job={mod.id} />)}</div>
            </section>
          )}

          {p.measures.length > 0 && (
            <section>
              <h2 className="mb-2 text-xl">Zmierz w trakcie</h2>
              <div className="space-y-2">{p.measures.map((m) => {
                const s = stepOfMeasure(mod, m.id), v = state.measurements[m.id]?.value;
                return (
                  <button key={m.id} type="button" disabled={!s} onClick={() => s && start(mod.steps.indexOf(s))} className={`flex min-h-14 w-full items-center gap-3 rounded-md border px-3 py-2 text-left leading-snug active:bg-line ${v ? 'border-ok/50 bg-ok/8' : 'border-line bg-raised'}`}>
                    <span className="min-w-0 flex-1">{m.label}<span className="block text-base text-mute">{m.hint}</span></span><span className={`shrink-0 font-semibold ${v ? 'num text-ok' : 'text-warn'}`}>{v ? `${v} ${m.unit}` : s ? `krok ${mod.steps.indexOf(s) + 1}` : ''}</span>
                  </button>
                );
              })}</div>
            </section>
          )}

          {TOOL_CATEGORIES.filter((x) => x.id !== 'tools').map((x) => <ToolSection key={x.id} title={NEED[x.id]!} items={p.need[x.id]} mod={mod} />)}
          <ToolSection title="Ułatwi pracę, ale nie jest konieczne" items={p.easier} mod={mod} />

          {p.specs.length > 0 && (
            <details className="group rounded-lg border border-line">
              <summary className="flex min-h-14 items-center gap-3 px-3"><span className="flex-1"><span className="font-head text-xl">Momenty, płyny i wymiary</span><span className="block text-base text-mute">Potwierdzone: <span className="num">{c.specs.done}/{c.specs.total}</span></span></span><Icon name="down" className="size-5 text-mute group-open:rotate-180" /></summary>
              <div className="space-y-3 p-3 pt-0">{p.specs.map((s) => <SpecCard key={s.id} id={s.id} />)}</div>
            </details>
          )}
          <button type="button" className="btn btn-quiet w-full" onClick={() => go(`ustawienia/klucze/${mod.id}`)}><Icon name="sliders" className="size-5" />Uzupełnij dane do tej pracy</button>
        </div>
        <div className="flex gap-2 border-t border-line p-3">
          <button type="button" className="btn btn-quiet min-h-14 px-4" onClick={() => go(`praca/${mod.id}/pdf`)}><Icon name="file" className="size-5" />PDF</button>
          {seen > 0 && <button type="button" className="btn btn-quiet min-h-14 px-3" onClick={() => start(0)}>Od początku</button>}
          <button type="button" className="btn btn-main min-h-14 flex-1 text-lg" onClick={() => start(Math.max(0, seen))}>{seen > 0 ? `Krok ${seen + 1}` : 'Zaczynam'}<Icon name="next" /></button>
        </div>
      </section>
    </>
  );
}

function ToolSection({ title, items, mod }: { title: string; items: ToolItem[]; mod: ModuleDef }) {
  const { state, dispatch } = useApp();
  if (!items.length) return null;
  const toggle = (id: string) => dispatch({ type: 'PATCH', patch: { packed: state.packed.includes(id) ? state.packed.filter((x) => x !== id) : [...state.packed, id] } });
  return (
    <section>
      <h2 className="mb-2 flex items-baseline gap-2 text-xl"><span className="flex-1">{title}</span><span className="num text-base text-mute">{items.filter((t) => state.packed.includes(t.id)).length}/{items.length}</span></h2>
      <div className="space-y-2">{items.map((t) => <CheckRow key={t.id} checked={state.packed.includes(t.id)} onChange={() => toggle(t.id)} sub={<ToolNote t={t} mods={[mod]} />}>{t.label}</CheckRow>)}</div>
    </section>
  );
}

/** Dopisek pod narzędziem: rozmiary już znane, ile brakuje i potwierdzone dane. */
export function ToolNote({ t, mods }: { t: ToolItem; mods: ModuleDef[] }) {
  const { state } = useApp();
  const mine = [...new Set(mods.flatMap((m) => { const p = prepare(m.id), bag = [...p.need.tools, ...p.easier].map((x) => x.id); return p.fasteners.filter((f) => toolFor(f, bag) === t.id); }))];
  const known = [...new Set(mine.filter((f) => state.toolSizes[f.key]).map((f) => sizeText(f, state.toolSizes[f.key]!)))].sort((a, b) => a.localeCompare(b, 'pl', { numeric: true })), left = mine.length - mine.filter((f) => state.toolSizes[f.key]).length;
  return (
    <>
      {t.note && <span className="block">{t.note}</span>}
      {known.length > 0 && <span className="num block text-ok">{known.join(', ')}</span>}
      {left > 0 && <span className="block text-warn">Rozmiary do zmierzenia: <span className="num">{left}</span></span>}
      {t.specs?.map((id) => { const r = resolveSpec(id, state.specOverrides, state.profile.origin); return <span key={id} className="block">{r.spec.label.replace(/ \([^()]*\)$/, '')}: <span className={r.warning ? 'text-warn' : 'num text-ok'}>{r.warning ? r.warning.toLowerCase() : r.text}</span></span>; })}
    </>
  );
}
