import { useEffect, useRef, useState } from 'react';
import type { ModuleDef, ModuleId, Step } from '../types';
import { BLEED_METHODS, MODULE_BY_ID, STAGE_LABEL } from '../data/procedures';
import { CHALLENGES } from '../data/challenges';
import { MEASUREMENTS } from '../data/measurements';
import { SLOT_BY_ID } from '../data/photos';
import { canFinishModule, isRearModule, moduleNotice, nextStepIndex, rearModuleMode, stepGate } from '../engine/rules';
import { go, now, useApp } from '../hooks/app';
import { useWakeLock } from '../hooks/useWakeLock';
import { usePhotos } from '../hooks/usePhotos';
import { StepVisual } from '../components/StepVisual';
import { ForkLeakPicker, MeasureGroup, RearBrakePicker, SpecCard, ToolSizeField } from '../components/fields';
import { ForkSim, GreaseGame, HydraulicSim } from '../components/Sims';
import { CheckRow, ConfirmButton, Icon, Note, Segmented } from '../components/ui';

type Mode = 'przewodnik' | 'egzamin' | 'motocykl';

export function ModuleView({ id, sub, stepId }: { id: ModuleId; sub?: string; stepId?: string }) {
  const { state } = useApp();
  const mod = MODULE_BY_ID[id];
  const mode: Mode = sub === 'egzamin' || sub === 'motocykl' ? sub : 'przewodnik';
  const notice = moduleNotice(state, id);
  if (isRearModule(id) && rearModuleMode(state.profile.rear) === 'info_only') {
    return (
      <div className="space-y-5"><Back /><h1 className="text-4xl">{mod.title}</h1>
        <Note tone="ok" title="Tył: bęben"><p>Bęben nie ma płynu ani klocków tarczowych. Obsługa szczęk jest poza zakresem tej aplikacji.</p></Note>
        <RearBrakePicker /></div>
    );
  }
  return (
    <div className="space-y-5">
      <Back />
      <header><h1 className="text-4xl">{mod.title}</h1><p className="mt-1 max-w-prose text-mute">{mod.intro}</p></header>
      <Segmented<Mode> label="Tryb" value={mode} onChange={(m) => go(`praca/${id}/${m}`)} options={[{ id: 'przewodnik', label: 'Przewodnik' }, { id: 'egzamin', label: 'Egzamin' }, { id: 'motocykl', label: 'Przy motocyklu' }]} />
      {notice.level !== 'ok' && <Note tone={notice.level === 'block' ? 'stop' : 'warn'}>{notice.reasons.map((r) => <p key={r}>{r}</p>)}</Note>}
      {mode === 'przewodnik' && <Guided mod={mod} stepId={stepId} />}
      {mode === 'egzamin' && <Exam id={id} />}
      {mode === 'motocykl' && <Checklist mod={mod} />}
    </div>
  );
}

const Back = () => <button type="button" onClick={() => go('')} className="-ml-2 flex min-h-12 items-center gap-1 px-2 font-semibold text-mute"><Icon name="back" /> Prace</button>;

function Confirms({ mod, step }: { mod: ModuleDef; step: Step }) {
  const { state, dispatch } = useApp();
  const got = state.progress[mod.id].confirms[step.id] ?? [];
  return <div className="space-y-2">{step.confirm!.map((c, index) => <CheckRow key={c} checked={got.includes(index)} onChange={() => dispatch({ type: 'CONFIRM', module: mod.id, step: step.id, index })}>{c}</CheckRow>)}</div>;
}

function FlagButtons({ mod, step }: { mod: ModuleDef; step: Step }) {
  const { state, dispatch } = useApp();
  const [note, setNote] = useState('');
  if (!step.redFlags) return null;
  return (
    <details className="rounded-lg border border-stop/60">
      <summary className="flex min-h-14 items-center gap-3 px-4 font-semibold text-stop"><Icon name="flag" /> Coś jest nie tak</summary>
      <div className="space-y-3 p-4 pt-0">
        {step.redFlags.map((f) => {
          const id = `${mod.id}:${step.id}:${f.id}`;
          const active = state.redFlags.some((x) => x.id === id);
          return (
            <div key={f.id} className="rounded-md bg-panel p-3">
              <p className="font-semibold">{f.label}</p><p className="mt-1">{f.action}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {active
                  ? <><button type="button" className="btn btn-main" onClick={() => go(`dziennik/${encodeURIComponent(id)}`)}>Notatka dla mechanika</button><ConfirmButton label="Problem rozwiązany" confirmLabel="Tak, zdejmij flagę" onConfirm={() => dispatch({ type: 'FLAG_CLEAR', id })} /></>
                  : <button type="button" className="btn btn-stop" onClick={() => { dispatch({ type: 'FLAG_ADD', module: mod.id, step: step.id, flagId: f.id, note, at: now() }); setNote(''); }}>Mam ten problem</button>}
              </div>
            </div>
          );
        })}
        <label className="block text-base text-mute">Notatka do flagi (opcjonalnie)<input className="field mt-1 text-ink" value={note} onChange={(e) => setNote(e.target.value)} /></label>
      </div>
    </details>
  );
}

function StepPhotos({ step }: { step: Step }) {
  const { views, add } = usePhotos();
  if (!step.photoSlots) return null;
  return (
    <details className="rounded-lg border border-line">
      <summary className="flex min-h-14 items-center gap-3 px-4 font-semibold"><Icon name="camera" /> Zdjęcia do tego kroku (opcjonalne)</summary>
      <div className="space-y-3 p-4 pt-0">
        {step.photoSlots.map((id) => {
          const v = views.find((x) => x.slot.id === id)!;
          return (
            <div key={id} className="flex items-center gap-3">
              {v.url && <img src={v.url} alt={v.slot.title} className="size-16 rounded object-cover" />}
              <p className="min-w-0 flex-1"><span className="block font-semibold">{SLOT_BY_ID[id]!.title}</span><span className="text-base text-mute">{v.slot.why}</span></p>
              <PhotoInput label={v.url ? 'Zmień' : 'Dodaj'} onFile={(f) => add(id, f)} />
            </div>
          );
        })}
      </div>
    </details>
  );
}

export function PhotoInput({ label, onFile }: { label: string; onFile: (f: File) => Promise<void> }) {
  const [busy, setBusy] = useState<'idle' | 'busy' | 'error'>('idle');
  return (
    <label className="btn btn-quiet shrink-0 cursor-pointer focus-within:outline-3 focus-within:outline-wolf">
      {busy === 'busy' ? 'Zapisuję' : busy === 'error' ? 'Nie udało się, spróbuj inne' : label}
      <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = '';
        if (!f) return;
        setBusy('busy');
        try { await onFile(f); setBusy('idle'); } catch { setBusy('error'); }
      }} />
    </label>
  );
}

const hasHiddenVerbose = (s: Step) => !!(s.specs || s.tools || s.measure);

function Guided({ mod, stepId }: { mod: ModuleDef; stepId?: string }) {
  const { state, dispatch } = useApp();
  const found = mod.steps.findIndex((s) => s.id === stepId);
  const i = found >= 0 ? found : nextStepIndex(state, mod);
  const step = mod.steps[i]!;
  const p = state.progress[mod.id];
  const done = p.done.includes(step.id);
  const gate = stepGate(state, mod, step);
  const [showWhy, setShowWhy] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const goStep = (n: number) => go(`praca/${mod.id}/przewodnik/${mod.steps[n]!.id}`);
  useEffect(() => setShowWhy(false), [step.id]);
  const finish = canFinishModule(state, mod.id);
  const last = i === mod.steps.length - 1;

  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr] lg:gap-8" ref={top}>
      <nav aria-label="Kroki" className="hidden lg:block">
        <ol className="space-y-1">{mod.steps.map((s, n) => (
          <li key={s.id}>
            {s.stage && s.stage !== mod.steps[n - 1]?.stage && <p className="mt-3 mb-1 font-head text-lg text-wolf">{STAGE_LABEL[s.stage]}</p>}
            <button type="button" aria-current={n === i ? 'step' : undefined} onClick={() => goStep(n)} className={`flex min-h-11 w-full items-center gap-2 rounded px-2 text-left text-base leading-tight ${n === i ? 'bg-raised text-ink' : 'text-mute'}`}>
              <span className={`num w-7 shrink-0 ${p.done.includes(s.id) ? 'text-ok' : ''}`}>{p.done.includes(s.id) ? '✓' : n + 1}</span>{s.title}
            </button>
          </li>))}</ol>
      </nav>
      <article className="space-y-5 pb-28">
        <header>
          {step.critical && <div className="hazard mb-3" />}
          <p className="flex flex-wrap items-center gap-x-3 text-mute"><span className="num text-wolf">{i + 1}/{mod.steps.length}</span>{step.stage && <span>{STAGE_LABEL[step.stage]}</span>}{done && <span className="font-semibold text-ok">zrobione</span>}</p>
          <h2 className="mt-1 text-4xl">{step.title}</h2>
        </header>
        {step.warn?.map((w) => <Note key={w.text} tone={w.level === 'stop' ? 'stop' : 'warn'}><p className={w.level === 'stop' ? 'font-semibold' : ''}>{w.text}</p></Note>)}
        {step.widget === 'bleedMethod' && <BleedSteps />}
        {step.body.length > 0 && <ol className="max-w-prose space-y-3">{step.body.map((b, n) => <li key={b} className="flex gap-3 text-lg leading-snug"><span className="num mt-0.5 text-wolf">{n + 1}</span><span>{b}</span></li>)}</ol>}
        {step.why && (showWhy ? <p className="max-w-prose border-l-2 border-wolf pl-4 text-mute">{step.why}</p> : <button type="button" className="btn btn-quiet" onClick={() => setShowWhy(true)}>Dlaczego tak?</button>)}
        {step.widget === 'forkLeak' && <ForkLeakPicker />}
        {step.widget === 'rearBrake' && <RearBrakePicker />}
        {step.visual && <StepVisual key={step.id} visual={step.visual} />}
        {hasHiddenVerbose(step) && (
          <section className="space-y-4">
            {step.measure && <div className="panel space-y-5"><h3 className="text-2xl">Zmierz i zapisz</h3><MeasureGroup ids={step.measure} /></div>}
            {step.specs?.map((s) => <SpecCard key={s} id={s} />)}
            {step.tools && <div className="panel space-y-4"><h3 className="text-2xl">Rozmiary kluczy</h3>{step.tools.map((t) => <ToolSizeField key={t} k={t} />)}</div>}
          </section>
        )}
        <StepPhotos step={step} />
        <FlagButtons mod={mod} step={step} />
        {step.confirm && <section><h3 className="mb-2 text-2xl">{step.critical ? 'Bramka bezpieczeństwa' : 'Sprawdź przed dalszą pracą'}</h3><Confirms mod={mod} step={step} /></section>}
        {!done && gate.level !== 'ok' && <Note tone={gate.level === 'block' ? 'stop' : 'warn'} title={gate.level === 'block' ? 'Zanim zamkniesz ten krok' : undefined}><ul className="space-y-1">{gate.reasons.map((r) => <li key={r}>{r}</li>)}</ul></Note>}
        {done && last && !p.finishedAt && (
          <section className="panel space-y-3">
            <h3 className="text-2xl">Zakończ pracę</h3>
            {finish.level === 'block' ? <ul className="list-disc space-y-1 pl-5 text-mute">{finish.reasons.map((r) => <li key={r}>{r}</li>)}</ul> : <p>Wszystkie bramki są zamknięte. Wpis trafi do dziennika.</p>}
            <button type="button" className="btn btn-main w-full" disabled={finish.level === 'block'} onClick={() => dispatch({ type: 'MODULE_FINISH', module: mod.id, at: now() })}>Zamknij pracę</button>
          </section>
        )}
        {p.finishedAt && last && <Note tone="ok" title="Praca zamknięta"><p>Wpis jest w dzienniku. Stare płyny i szmaty oddaj w PSZOK.</p></Note>}
        {p.done.length > 0 && <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          {done && <ConfirmButton label="Cofnij ten krok" confirmLabel="Cofnij razem z zależnymi" onConfirm={() => dispatch({ type: 'STEP_UNDO', module: mod.id, step: step.id })} />}
          {p.done.length > 0 && <ConfirmButton label="Zacznij pracę od nowa" confirmLabel="Tak, wyczyść postęp" onConfirm={() => { dispatch({ type: 'MODULE_RESET', module: mod.id }); goStep(0); }} />}
        </div>}
      </article>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-5xl gap-2 px-4 py-3">
          <button type="button" aria-label="Poprzedni krok" className="btn btn-quiet w-14 px-0" disabled={i === 0} onClick={() => goStep(i - 1)}><Icon name="back" /></button>
          {done
            ? <button type="button" className="btn btn-main min-h-14 flex-1 text-lg" disabled={last} onClick={() => goStep(i + 1)}>{last ? 'To był ostatni krok' : 'Następny krok'}</button>
            : <button type="button" className="btn btn-main min-h-14 flex-1 text-lg" disabled={gate.level === 'block'} onClick={() => { dispatch({ type: 'STEP_DONE', module: mod.id, step: step.id }); if (!last) goStep(i + 1); }}>{gate.level === 'block' ? <><Icon name="lock" /> Zrobione</> : 'Zrobione'}</button>}
          <button type="button" aria-label="Następny krok bez zamykania" className="btn btn-quiet w-14 px-0" disabled={last} onClick={() => goStep(i + 1)}><Icon name="next" /></button>
        </div>
      </div>
    </div>
  );
}

function BleedSteps() {
  const { state, dispatch } = useApp();
  const m = BLEED_METHODS[state.bleedMethod];
  return (
    <div className="space-y-4">
      <Segmented label="Metoda" value={state.bleedMethod} onChange={(bleedMethod) => dispatch({ type: 'PATCH', patch: { bleedMethod } })} options={[{ id: 'classic', label: 'Pompowanie' }, { id: 'check_valve', label: 'Zaworek' }, { id: 'syringe', label: 'Strzykawka' }]} />
      <ol className="max-w-prose space-y-3">{m.steps.map((s, n) => <li key={s} className="flex gap-3 text-lg leading-snug"><span className="num mt-0.5 text-wolf">{n + 1}</span>{s}</li>)}</ol>
    </div>
  );
}

function Checklist({ mod }: { mod: ModuleDef }) {
  const { state, dispatch } = useApp();
  const [wake, setWake] = useState(true);
  const status = useWakeLock(wake);
  const p = state.progress[mod.id];
  const current = mod.steps.find((s) => !p.done.includes(s.id));
  const measures = MEASUREMENTS.filter((m) => m.modules.includes(mod.id));
  const finish = canFinishModule(state, mod.id);
  return (
    <div className="space-y-6 pb-8">
      <CheckRow checked={wake} onChange={() => setWake(!wake)} sub={status === 'unsupported' ? 'Ta przeglądarka tego nie potrafi. Wydłuż wygaszanie w ustawieniach telefonu.' : status === 'denied' ? 'Telefon odmówił, np. przez oszczędzanie baterii.' : status === 'on' ? 'Ekran nie zgaśnie.' : undefined}>Nie wygaszaj ekranu</CheckRow>
      <ol className="space-y-3">
        {mod.steps.map((s, n) => {
          const done = p.done.includes(s.id);
          const cur = s === current;
          const gate = stepGate(state, mod, s);
          return (
            <li key={s.id}>
              {s.stage && s.stage !== mod.steps[n - 1]?.stage && <h2 className="mt-6 mb-2 text-2xl text-wolf">{STAGE_LABEL[s.stage]}</h2>}
              <div className={`rounded-lg ${cur ? 'bg-panel p-3 ring-2 ring-wolf' : ''}`}>
                {cur && s.critical && <div className="hazard mb-3" />}
                {done || !cur
                  ? <div className={`flex min-h-14 items-center gap-3 rounded-md px-3 ${done ? 'text-ok' : 'text-mute'}`}><span className="num w-8 shrink-0">{done ? <Icon name="check" /> : n + 1}</span><span className="flex-1 leading-snug">{s.title}</span>{done && <button type="button" className="min-h-12 px-2 text-base text-mute underline" onClick={() => dispatch({ type: 'STEP_UNDO', module: mod.id, step: s.id })}>Cofnij</button>}</div>
                  : (
                    <div className="space-y-3">
                      <h3 className="text-3xl"><span className="num mr-2 text-2xl text-wolf">{n + 1}</span>{s.title}</h3>
                      {s.warn?.filter((w) => w.level === 'stop').map((w) => <Note key={w.text} tone="stop"><p className="font-semibold">{w.text}</p></Note>)}
                      {s.widget === 'forkLeak' && <ForkLeakPicker />}{s.widget === 'rearBrake' && <RearBrakePicker />}{s.widget === 'bleedMethod' && <BleedSteps />}
                      <ul className="list-disc space-y-1 pl-5">{s.body.map((b) => <li key={b}>{b}</li>)}</ul>
                      {s.measure && <MeasureGroup ids={s.measure} />}
                      {s.specs?.map((x) => <SpecCard key={x} id={x} />)}
                      {s.confirm && <Confirms mod={mod} step={s} />}
                      <FlagButtons mod={mod} step={s} />
                      {gate.level === 'block' && <Note tone="stop">{gate.reasons.map((r) => <p key={r}>{r}</p>)}</Note>}
                      <button type="button" className="btn btn-main min-h-16 w-full text-xl" disabled={gate.level === 'block'} onClick={() => dispatch({ type: 'STEP_DONE', module: mod.id, step: s.id })}>Zrobione</button>
                    </div>
                  )}
              </div>
            </li>
          );
        })}
      </ol>
      {!current && !p.finishedAt && <button type="button" className="btn btn-main min-h-16 w-full text-xl" disabled={finish.level === 'block'} onClick={() => dispatch({ type: 'MODULE_FINISH', module: mod.id, at: now() })}>Zamknij pracę</button>}
      {p.finishedAt && <Note tone="ok" title="Praca zamknięta"><p>Wpis jest w dzienniku.</p></Note>}
      {measures.length > 0 && <section className="panel space-y-5"><h2 className="text-2xl">Szybki zapis pomiarów</h2><MeasureGroup ids={measures.map((m) => m.id)} /></section>}
    </div>
  );
}

function Exam({ id }: { id: ModuleId }) {
  return (
    <div className="space-y-12 pb-8">
      <Quiz id={id} />
      {id === 'forks' && <ForkSim />}
      {(id === 'pads_front' || id === 'pads_rear') && <GreaseGame />}
      {id === 'fluid_front' && <HydraulicSim axis="front" />}
      {id === 'fluid_rear' && <HydraulicSim axis="rear" />}
    </div>
  );
}

function Quiz({ id }: { id: ModuleId }) {
  const { state, dispatch } = useApp();
  const qs = CHALLENGES.filter((c) => c.modules.includes(id));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [crit, setCrit] = useState(0);
  const best = state.scores[id];
  const q = qs[i];
  if (!q) {
    return (
      <section className="panel space-y-3">
        <h2 className="text-3xl">Wynik: <span className="num">{score}/{qs.length}</span></h2>
        {crit > 0 ? <Note tone="stop" title="Błędy krytyczne"><p>Liczba: {crit}. Powtórz egzamin, zanim weźmiesz klucz do ręki.</p></Note> : <Note tone="ok"><p>Bez błędów krytycznych.</p></Note>}
        <button type="button" className="btn btn-main" onClick={() => { setI(0); setScore(0); setCrit(0); setPicked(null); }}>Jeszcze raz</button>
      </section>
    );
  }
  const answer = picked === null ? null : q.options[picked]!;
  const next = () => {
    if (i === qs.length - 1) dispatch({ type: 'SCORE', module: id, score, total: qs.length, at: now() });
    setI(i + 1); setPicked(null);
  };
  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-3"><h2 className="text-3xl">{q.title}</h2><span className="num text-mute">{i + 1}/{qs.length}</span></div>
      <p className="max-w-prose text-lg">{q.situation}</p>
      <div className="space-y-2">
        {q.options.map((o, n) => (
          <button key={o.text} type="button" disabled={picked !== null} onClick={() => { setPicked(n); if (o.ok) setScore(score + 1); else if (q.critical) setCrit(crit + 1); }}
            className={`flex min-h-14 w-full items-center rounded-md border px-4 py-3 text-left leading-snug ${picked === null ? 'border-line bg-raised active:bg-line' : o.ok ? 'border-ok bg-ok/12' : picked === n ? 'border-stop bg-stop/12' : 'border-line opacity-60'}`}>{o.text}</button>
        ))}
      </div>
      <div aria-live="polite">{answer && <Note tone={answer.ok ? 'ok' : 'stop'} title={answer.ok ? 'Dobrze' : q.critical ? 'Błąd krytyczny' : 'Nie tak'}><p>{answer.feedback}</p></Note>}</div>
      {answer && <button type="button" className="btn btn-main w-full" onClick={next}>{i === qs.length - 1 ? 'Pokaż wynik' : 'Następna sytuacja'}</button>}
      {best && i === 0 && picked === null && <p className="text-mute">Najlepszy wynik: <span className="num">{best.best}/{best.total}</span></p>}
    </section>
  );
}
