import { useEffect, useRef, useState } from 'react';
import type { ModuleDef, Step } from '../types';
import { listOf, STAGE_LABEL } from '../data/procedures';
import { moduleNotice } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { calm, useInsets, useStage } from '../three/stage';
import { StepVisual } from '../components/StepVisual';
import { ForkLeakPicker, MeasureGroup, RearBrakePicker, SpecCard, ToolSizeField } from '../components/fields';
import { BleedSteps, FlagButtons, StepPhotos } from '../components/step';
import { ViewButtons } from '../components/ViewButtons';
import { Icon, Note } from '../components/ui';

/** Podgląd pracy krok po kroku na modelu 3D. Nic tu nie jest oceniane ani blokowane. */
export function Simulator({ mod, stepId }: { mod: ModuleDef; stepId?: string }) {
  const { state, dispatch } = useApp();
  const { stage, mod: three, status } = useStage();
  const sheet = useRef<HTMLElement>(null), bar = useRef<HTMLSpanElement>(null), body = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [list, setList] = useState(false), [playing, setPlaying] = useState(false);
  const wanted = stepId ?? state.lastStep[mod.id], found = mod.steps.findIndex((s) => s.id === wanted), i = Math.max(0, found);
  const step = mod.steps[i]!, last = i === mod.steps.length - 1, notice = moduleNotice(state, mod.id);
  const to = (n: number) => { setList(false); go(`praca/${mod.id}/podglad/${mod.steps[n]!.id}`); };
  useInsets(sheet, 72);
  useEffect(() => { dispatch({ type: 'LOOK', module: mod.id, step: step.id }); body.current?.scrollTo(0, 0); setOpen(false); }, [dispatch, mod.id, step.id]);
  useEffect(() => {
    if (!stage || !three) return;
    stage.wear([], []); // instrukcja pokazuje motocykl taki, jaki jest, bez przymierzanych dodatków
    stage.onTime = (t, dur, on) => { if (bar.current) bar.current.style.transform = `scaleX(${dur ? Math.min(1, t / dur) : 0})`; setPlaying(on); };
    const s = three.sceneFor(mod.id, i); stage.show(s.scene, s.before, { play: !calm() });
    return () => { stage.onTime = null; };
  }, [stage, three, mod.id, i]);

  return (
    <>
      <header className="hud-top pointer-events-none fixed inset-x-0 top-0 z-20 p-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="flex items-start gap-2 *:pointer-events-auto">
          <button type="button" className="hud-btn" aria-label={mod.kind === 'manual' ? 'Wróć do serwisu' : 'Wróć do garażu'} onClick={() => go(listOf(mod))}><Icon name="back" /></button>
          <button type="button" className="hud-btn min-w-0" aria-expanded={list} onClick={() => setList(!list)}><Icon name="list" className="size-5" /><span className="num text-wolf">{i + 1}/{mod.steps.length}</span><span className="hidden truncate sm:inline">{mod.short}</span></button>
          <span className="pointer-events-none! flex-1" /><ViewButtons />
        </div>
        {list && (
          <nav aria-label="Kroki" className="pointer-events-auto mt-2 max-h-[60dvh] overflow-y-auto rounded-xl border border-line bg-panel p-2 sm:max-w-md">
            <p className="px-3 pt-1 font-head text-xl">{mod.title}</p>
            <ol>{mod.steps.map((s, n) => (
              <li key={s.id}>
                {s.stage && s.stage !== mod.steps[n - 1]?.stage && <p className="px-3 pt-3 font-head text-lg text-wolf">{STAGE_LABEL[s.stage]}</p>}
                <button type="button" aria-current={n === i ? 'step' : undefined} onClick={() => to(n)} className={`flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left leading-tight ${n === i ? 'bg-raised' : 'text-mute'}`}><span className="num w-7 shrink-0 text-wolf">{n + 1}</span>{s.title}</button>
              </li>))}</ol>
          </nav>
        )}
      </header>

      <section ref={sheet} className="sheet" data-open={open} style={{ '--sheet-safe': 'env(safe-area-inset-bottom)' } as React.CSSProperties} aria-label="Opis kroku">
        <span className="block h-1 overflow-hidden rounded-t-[18px] bg-line"><span ref={bar} className="block h-full origin-left bg-wolf" style={{ transform: 'scaleX(0)' }} /></span>
        {step.critical && <div className="hazard mx-4 mt-3" />}
        <div className="flex items-start gap-2 p-4 pb-2">
          <h2 className="flex-1 text-2xl" aria-live="polite">{step.title}</h2>
          <button type="button" className="sheet-grab hud-btn" aria-expanded={open} aria-label={open ? 'Zwiń opis' : 'Rozwiń opis'} onClick={() => setOpen(!open)}><Icon name={open ? 'down' : 'up'} className="size-5" /></button>
        </div>
        <div ref={body} className="sheet-scroll space-y-4">
          {i === 0 && notice.level !== 'ok' && <Note tone={notice.level === 'block' ? 'stop' : 'warn'}>{notice.reasons.map((r) => <p key={r}>{r}</p>)}</Note>}
          {i === 0 && mod.kind === 'manual' && <div className="max-w-prose space-y-2"><p>{mod.intro}</p>{mod.shop && (mod.level === 4 ? <Note tone="warn"><p>{mod.shop}</p></Note> : <p>{mod.shop}</p>)}<p className="text-base text-mute">Podstawa: {mod.basis}.</p></div>}
          {status === 'none' && step.visual && <StepVisual key={step.id} visual={step.visual} />}
          {step.warn?.map((w) => <Note key={w.text} tone={w.level === 'stop' ? 'stop' : 'warn'}><p>{w.text}</p></Note>)}
          {step.widget === 'bleedMethod' && <BleedSteps />}
          {step.body.length > 0 && <ol className="max-w-prose space-y-2">{step.body.map((b, n) => <li key={b} className="flex gap-3 leading-snug"><span className="num text-wolf">{n + 1}</span><span>{b}</span></li>)}</ol>}
          <Details mod={mod} step={step} />
        </div>
        <div className="flex gap-2 border-t border-line p-3">
          <button type="button" aria-label="Poprzedni krok" className="btn btn-quiet min-h-14 w-14 px-0" disabled={i === 0} onClick={() => to(i - 1)}><Icon name="back" /></button>
          {stage && <button type="button" className="btn btn-quiet min-h-14 px-4" onClick={() => (playing ? stage.pause() : stage.resume())}><Icon name={playing ? 'pause' : 'replay'} className="size-5" />{playing ? 'Pauza' : 'Powtórz'}</button>}
          <button type="button" className="btn btn-main min-h-14 flex-1 text-lg" onClick={() => (last ? go(`praca/${mod.id}/motocykl`) : to(i + 1))}>{last ? 'Lista do pracy' : 'Dalej'}{!last && <Icon name="next" />}</button>
        </div>
      </section>
    </>
  );
}

function Details({ mod, step }: { mod: ModuleDef; step: Step }) {
  return (
    <>
      {step.why && <p className="max-w-prose border-l-2 border-wolf pl-3 text-mute">{step.why}</p>}
      {step.confirm && <div><h3 className="text-xl">Po czym poznasz, że jest dobrze</h3><ul className="mt-1 space-y-1">{step.confirm.map((c) => <li key={c} className="flex gap-2"><Icon name="check" className="mt-0.5 size-5 text-ok" />{c}</li>)}</ul></div>}
      {step.widget === 'forkLeak' && <ForkLeakPicker />}
      {step.widget === 'rearBrake' && <RearBrakePicker />}
      {step.specs?.map((s) => <SpecCard key={s} id={s} />)}
      {step.measure && <div className="space-y-5"><h3 className="text-xl">Zmierz i zapisz</h3><MeasureGroup ids={step.measure} /></div>}
      {step.tools && <div className="space-y-4"><h3 className="text-xl">Rozmiary kluczy</h3>{step.tools.map((t) => <ToolSizeField key={t} k={t} />)}</div>}
      <FlagButtons mod={mod} step={step} />
      <StepPhotos step={step} />
      <div className="grid gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-quiet justify-start" onClick={() => go(`praca/${mod.id}/motocykl`)}><Icon name="wrench" className="size-5" />Lista do pracy przy motocyklu</button>
        <button type="button" className="btn btn-quiet justify-start" onClick={() => go(`praca/${mod.id}/sprawdz`)}><Icon name="quiz" className="size-5" />Sprawdź, czy pamiętasz</button>
      </div>
    </>
  );
}
