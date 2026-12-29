import { useState } from 'react';
import type { ModuleDef, ModuleId } from '../types';
import { listOf, MODULE_BY_ID, STAGE_LABEL } from '../data/procedures';
import { CHALLENGES } from '../data/challenges';
import { MEASUREMENTS } from '../data/measurements';
import { canFinishModule, isRearModule, moduleNotice, rearModuleMode, stepGate } from '../engine/rules';
import { go, now, useApp } from '../hooks/app';
import { useWakeLock } from '../hooks/useWakeLock';
import { FastenerRow, ForkLeakPicker, MeasureGroup, RearBrakePicker, SpecCard } from '../components/fields';
import { ForkSim, GreaseGame, HydraulicSim } from '../components/Sims';
import { BleedSteps, Confirms, FlagButtons } from '../components/step';
import { CheckRow, ConfirmButton, Icon, Note } from '../components/ui';
import { Prepare } from './Prepare';
import { Simulator } from './Simulator';
import { PdfExport } from './PdfExport';

/** Czy ten adres pokazuje model 3D na całym ekranie. */
export const isPreview = (id: ModuleId, sub: string | undefined, rear: Parameters<typeof rearModuleMode>[0]) => sub !== 'motocykl' && sub !== 'sprawdz' && !(isRearModule(id) && rearModuleMode(rear) === 'info_only');

export function ModuleView({ id, sub, stepId }: { id: ModuleId; sub?: string; stepId?: string }) {
  const { state } = useApp();
  const mod = MODULE_BY_ID[id];
  if (isPreview(id, sub, state.profile.rear)) return sub === 'podglad' ? <Simulator mod={mod} stepId={stepId} /> : sub === 'pdf' ? <PdfExport mod={mod} /> : <Prepare mod={mod} />;
  const notice = moduleNotice(state, id);
  const drum = isRearModule(id) && rearModuleMode(state.profile.rear) === 'info_only';
  return (
    <div className="space-y-5">
      <div className="-ml-2 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => go(listOf(mod))} className="flex min-h-12 items-center gap-1 px-2 font-semibold text-mute"><Icon name="back" /> {mod.kind === 'manual' ? 'Serwis' : 'Garaż'}</button>
        {!drum && <button type="button" className="btn btn-quiet" onClick={() => go(`praca/${id}`)}><Icon name="play" className="size-5" />Pokaż w 3D</button>}
      </div>
      <h1 className="text-4xl">{mod.title}</h1>
      {drum ? <><Note tone="ok" title="Tył: bęben"><p>Bęben nie ma płynu ani klocków tarczowych. Obsługa szczęk jest poza zakresem tej aplikacji.</p></Note><RearBrakePicker /></> : (
        <>
          <p className="max-w-prose text-mute">{sub === 'motocykl' ? 'Lista do odhaczania na parkingu. Pilnuje kolejności i kroków, od których zależy bezpieczeństwo.' : 'Kilka sytuacji z tej pracy. Wynik jest tylko dla Ciebie.'}</p>
          {notice.level !== 'ok' && <Note tone={notice.level === 'block' ? 'stop' : 'warn'}>{notice.reasons.map((r) => <p key={r}>{r}</p>)}</Note>}
          {sub === 'motocykl' ? <Checklist mod={mod} /> : <Exam id={id} />}
        </>
      )}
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
                      {s.tools?.map((t) => <FastenerRow key={t} k={t} job={mod.id} />)}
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
      {p.done.length > 0 && <ConfirmButton label="Zacznij listę od nowa" confirmLabel="Tak, wyczyść postęp" onConfirm={() => dispatch({ type: 'MODULE_RESET', module: mod.id })} />}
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
        {crit > 0 ? <Note tone="stop" title="To warto powtórzyć"><p>Pomyłki w sprawach bezpieczeństwa: {crit}. Obejrzyj te kroki jeszcze raz.</p></Note> : <Note tone="ok"><p>Sprawy bezpieczeństwa masz opanowane.</p></Note>}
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
      <div aria-live="polite">{answer && <Note tone={answer.ok ? 'ok' : 'stop'} title={answer.ok ? 'Dobrze' : 'Lepiej inaczej'}><p>{answer.feedback}</p></Note>}</div>
      {answer && <button type="button" className="btn btn-main w-full" onClick={next}>{i === qs.length - 1 ? 'Pokaż wynik' : 'Następna sytuacja'}</button>}
      {best && i === 0 && picked === null && <p className="text-mute">Najlepszy wynik: <span className="num">{best.best}/{best.total}</span></p>}
    </section>
  );
}
