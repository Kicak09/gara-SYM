import { useReducer, useState, type Dispatch, type ReactNode } from 'react';
import type { Axis, CaliperZone } from '../types';
import { circuitProblems, initialSim, leverFeel, LOW_MARK, simulatorReducer, type SimAction, type SimEvent, type SimState, type SupportPoint } from '../engine/simulatorReducer';
import { BLEED_METHODS } from '../data/procedures';
import { ForkSvg } from './ForkSvg';
import { HydraulicSvg } from './HydraulicSvg';
import { SupportSvg } from './SupportSvg';
import { CaliperSvg, ZONE_LABELS } from './CaliperSvg';
import { CheckRow, Note, Segmented } from './ui';

const useSim = () => useReducer(simulatorReducer, initialSim);
type P = { s: SimState; d: Dispatch<SimAction> };

const Btn = ({ onClick, children, main, disabled }: { onClick: () => void; children: ReactNode; main?: boolean; disabled?: boolean }) => (
  <button type="button" disabled={disabled} onClick={onClick} className={`btn w-full ${main ? 'btn-main' : 'btn-quiet'} disabled:opacity-50`}>{children}</button>
);

function Feedback({ events, mistakes, done }: { events: SimEvent[]; mistakes: number; done?: string }) {
  const last = events[0];
  return (
    <div aria-live="polite" className="space-y-2">
      {done ? <Note tone="ok" title={done}><p>Błędy po drodze: <span className="num">{mistakes}</span></p></Note>
        : last ? <Note tone={last.level === 'error' ? 'stop' : last.level}><p>{last.text}</p></Note>
          : <p className="text-mute">Tu zobaczysz skutek każdego ruchu. Błędy nic nie kosztują.</p>}
    </div>
  );
}

const Frame = ({ title, text, onReset, children }: { title: string; text: string; onReset: () => void; children: ReactNode }) => (
  <section className="space-y-4">
    <div className="flex items-start justify-between gap-3"><div><h2 className="text-3xl">{title}</h2><p className="text-mute">{text}</p></div><button type="button" className="btn btn-quiet shrink-0" onClick={onReset}>Od nowa</button></div>
    {children}
  </section>
);

function SupportPart({ s, d }: P) {
  const p = s.support;
  const pts: { id: SupportPoint; label: string }[] = [{ id: 'exhaust', label: 'Lewarek pod rurę' }, { id: 'wide_board', label: 'Szeroka deska pod silnik' }, { id: 'engine_block', label: 'Wąski kloc obok rury' }, { id: 'headstock', label: 'Stojak pod główkę ramy' }];
  const t = (patch: Extract<SimAction, { type: 'SUPPORT_SET' }>['patch']) => d({ type: 'SUPPORT_SET', patch });
  return (
    <Frame title="Podnieś przód" text="Wybierz podparcie i przygotuj motocykl." onReset={() => d({ type: 'RESET', part: 'support' })}>
      <div className="panel"><SupportSvg point={p.point} lifted={p.lifted} /></div>
      <Feedback events={s.events} mistakes={s.mistakes} />
      <div className="grid grid-cols-2 gap-2">{pts.map((o) => <button key={o.id} type="button" aria-pressed={p.point === o.id} onClick={() => t({ point: o.id })} className={`btn border ${p.point === o.id ? 'border-wolf bg-wolf/15 text-wolf' : 'border-line bg-raised'}`}>{o.label}</button>)}</div>
      <div className="grid gap-2 sm:grid-cols-2">
        <CheckRow checked={p.chocked} onChange={() => t({ chocked: !p.chocked })}>Kliny pod tylnym kołem</CheckRow>
        <CheckRow checked={p.cold} onChange={() => t({ cold: !p.cold })}>Wydech jest zimny</CheckRow>
        <CheckRow checked={p.pipeTraced} onChange={() => t({ pipeTraced: !p.pipeTraced })}>Rura prześledzona do głowicy</CheckRow>
        <CheckRow checked={p.second} onChange={() => t({ second: !p.second })}>Druga podpora lub pasy</CheckRow>
      </div>
      {p.lifted ? <Btn onClick={() => d({ type: 'SUPPORT_LOWER' })}>Opuść motocykl</Btn> : <Btn main onClick={() => d({ type: 'SUPPORT_LIFT' })}>Podnieś przód</Btn>}
    </Frame>
  );
}

export function ForkSim() {
  const [s, d] = useSim();
  const f = s.fork;
  return (
    <div className="space-y-10">
      <SupportPart s={s} d={d} />
      <Frame title="Rozbierz i złóż lagę" text="Kolejność wybierasz sam. Laga reaguje na błędy." onReset={() => d({ type: 'RESET', part: 'fork' })}>
        <div className="panel"><ForkSvg exploded={f.capOff && !f.sealOn} focus={f.capOff && !f.sealOn ? [] : ['cap', 'oilSeal', 'bottomBolt']} oil={f.oil} bubbles={f.bubbles} film={f.film} sealFlipped={f.sealSide === 'spring_up'} sealCut={f.sealCut} showGap={f.oil > 0} /></div>
        <Feedback events={s.events} mistakes={s.mistakes} done={f.closed ? 'Laga złożona poprawnie' : undefined} />
        <div className="grid grid-cols-2 gap-2">
          <Btn onClick={() => d({ type: 'FORK_CRACK_CAP' })}>Rusz górny korek</Btn>
          <Btn onClick={() => d({ type: 'FORK_LOOSEN_UPPER_PINCH' })}>Poluzuj górną półkę</Btn>
          <Btn onClick={() => d({ type: 'FORK_CRACK_DAMPER_BOLT' })}>Rusz dolną śrubę</Btn>
          <Btn onClick={() => d({ type: 'FORK_TO_BENCH' })}>Wyjmij lagę na stół</Btn>
          <Btn onClick={() => d({ type: 'FORK_REMOVE_CAP' })}>Wykręć korek</Btn>
          <Btn onClick={() => d({ type: 'FORK_FILM' })}>{f.film ? 'Zdejmij folię' : 'Owiń krawędź folią'}</Btn>
          <Btn onClick={() => d({ type: 'FORK_FLIP_SEAL' })}>Obróć uszczelniacz: sprężynka {f.sealSide === 'spring_down' ? 'w dół' : 'w górę'}</Btn>
          <Btn onClick={() => d({ type: 'FORK_FIT_SEAL' })}>Osadź uszczelniacz</Btn>
          <Btn onClick={() => d({ type: 'FORK_POUR' })}>Dolej porcję oleju</Btn>
          <Btn onClick={() => d({ type: 'FORK_STROKE' })}>Przepompuj rurą</Btn>
        </div>
        <Btn main onClick={() => d({ type: 'FORK_CLOSE' })}>Zamknij lagę</Btn>
      </Frame>
    </div>
  );
}

export function HydraulicSim({ axis }: { axis: Axis }) {
  const [s, d] = useSim();
  const c = s[axis];
  const lever = axis === 'front' ? 'klamkę' : 'dźwignię';
  const feel = { soft: 'miękka', spongy: 'sprężynuje', firm: 'twarda' }[leverFeel(c)];
  const left = circuitProblems(c);
  return (
    <Frame title={axis === 'front' ? 'Odpowietrz przód' : 'Odpowietrz tył'} text="Wymień ciemny płyn na jasny i nie wpuść powietrza." onReset={() => d({ type: 'RESET', part: axis })}>
      <Segmented label="Metoda" value={c.method} onChange={(method) => d({ type: 'HYD_METHOD', axis, method })} options={(Object.keys(BLEED_METHODS) as (keyof typeof BLEED_METHODS)[]).map((id) => ({ id, label: { classic: 'Pompowanie', check_valve: 'Zaworek', syringe: 'Strzykawka' }[id] }))} />
      <div className="panel"><HydraulicSvg axis={axis} c={c} /></div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[['Zbiorniczek', `${c.reservoir}%`, c.reservoir < LOW_MARK], ['Stary płyn', `${c.old}%`, false], [axis === 'front' ? 'Klamka' : 'Dźwignia', feel, leverFeel(c) === 'soft']].map(([k, v, bad]) => (
          <div key={String(k)} className="rounded-md bg-panel px-1 py-2"><dt className="text-base text-mute">{k}</dt><dd className={`text-lg font-semibold tabular-nums ${bad ? 'text-stop' : ''}`}>{v}</dd></div>
        ))}
      </dl>
      <Feedback events={s.events} mistakes={s.mistakes} done={c.finished ? 'Układ odpowietrzony' : undefined} />
      <div className="grid grid-cols-2 gap-2">
        <Btn disabled={c.paintCovered} onClick={() => d({ type: 'HYD_COVER', axis })}>{c.paintCovered ? 'Lakier osłonięty' : 'Osłoń lakier'}</Btn>
        <Btn onClick={() => d({ type: 'HYD_HOSE', axis })}>{c.hose ? 'Zdejmij wężyk' : 'Załóż wężyk'}</Btn>
        <Btn onClick={() => d({ type: 'HYD_TOOL', axis, tool: 'ring6' })}>Klucz oczkowy{c.tool === 'ring6' && ' ✓'}</Btn>
        <Btn onClick={() => d({ type: 'HYD_TOOL', axis, tool: 'open_end' })}>Klucz płaski{c.tool === 'open_end' && ' ✓'}</Btn>
        <Btn main onClick={() => d({ type: c.lever === 'pressed' ? 'HYD_RELEASE' : 'HYD_PRESS', axis })}>{c.lever === 'pressed' ? `Puść ${lever}` : `Wciśnij ${lever}`}</Btn>
        <Btn main onClick={() => d({ type: 'HYD_BLEEDER', axis })}>{c.bleeder === 'open' ? 'Zamknij odpowietrznik' : 'Otwórz odpowietrznik'}</Btn>
        {c.method === 'syringe' && <Btn onClick={() => d({ type: 'HYD_PULL', axis })}>Pociągnij strzykawkę</Btn>}
        <Btn onClick={() => d({ type: 'HYD_TOPUP', axis })}>Dolej płynu</Btn>
      </div>
      <Btn onClick={() => d({ type: 'HYD_FINISH', axis })}>Sprawdź, czy układ jest gotowy</Btn>
      {!c.finished && <details className="text-mute"><summary className="flex min-h-12 items-center font-semibold text-ink">Co jeszcze zostało ({left.length})</summary><ul className="list-disc space-y-1 pl-5">{left.map((x) => <li key={x}>{x}</li>)}</ul></details>}
    </Frame>
  );
}

const GREASE: Record<CaliperZone, { mark: 'ok' | 'bad' | 'info'; text: string }> = {
  slidePins: { mark: 'ok', text: 'Tak. Cienka warstwa smaru silikonowego lub ceramicznego, zgodnego z gumą.' },
  padBack: { mark: 'ok', text: 'Tak. Odrobina pasty ceramicznej w miejscach styku z tłoczkiem i zaciskiem.' },
  padFriction: { mark: 'bad', text: 'Błąd krytyczny. Zatłuszczona okładzina nie hamuje. Klocki do wyrzucenia.' },
  disc: { mark: 'bad', text: 'Błąd krytyczny. Smar z tarczy przejdzie na okładziny i hamulca nie będzie.' },
  pistons: { mark: 'info', text: 'Nie. Tłoczek ma być czysty i suchy. Smar zbiera brud i szkodzi uszczelnieniu.' },
  bleeder: { mark: 'info', text: 'Nie. Smar trafi do płynu. Odpowietrznik chroni kapturek.' },
  padPin: { mark: 'info', text: 'Tylko oczyść. Smar tylko wtedy, gdy przewiduje go instrukcja.' },
  padSpring: { mark: 'info', text: 'Nie trzeba. Wystarczy oczyścić.' },
};

export function GreaseGame() {
  const [marks, setMarks] = useState<Partial<Record<CaliperZone, 'ok' | 'bad' | 'info'>>>({});
  const [last, setLast] = useState<CaliperZone | null>(null);
  const done = marks.slidePins && marks.padBack;
  return (
    <Frame title="Gdzie dać smar?" text="Dotknij dwóch miejsc na zacisku, w których smar jest dozwolony." onReset={() => { setMarks({}); setLast(null); }}>
      <div className="panel"><CaliperSvg marks={marks} onZone={(z) => { setMarks((m) => ({ ...m, [z]: GREASE[z].mark })); setLast(z); }} /></div>
      <div aria-live="polite" className="space-y-2">
        {last && <Note tone={GREASE[last].mark === 'ok' ? 'ok' : GREASE[last].mark === 'bad' ? 'stop' : 'warn'} title={ZONE_LABELS[last].pl}><p>{GREASE[last].text}</p></Note>}
        {done && <p className="font-semibold text-ok">Oba miejsca znalezione{Object.values(marks).includes('bad') ? ', ale po drodze zepsuty hamulec. Spróbuj jeszcze raz.' : '. Bezbłędnie na okładzinach i tarczy.'}</p>}
      </div>
    </Frame>
  );
}
