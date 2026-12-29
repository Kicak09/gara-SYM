import { useId, useState } from 'react';
import type { Component, ForkLeak, ModuleId, Origin, RearBrake, ToolSizeKey } from '../types';
import { COMPONENT_LABELS, resolveSpec } from '../data/specs';
import { VARIANT_BY_ID } from '../data/variants';
import { MEASUREMENT_BY_ID } from '../data/measurements';
import { DRIVES, drivesFor, FASTENER_BY_KEY, HOW, parseSize, shortName, sizeLeads, sizeText, writeSize, type Drive } from '../data/fasteners';
import { discVerdict } from '../engine/rules';
import { go, now, useApp } from '../hooks/app';
import { Badge, Icon, Note, Segmented } from './ui';

/** Parametr z jawnym statusem. Edytor wymaga źródła, bez niego wartość pozostaje niepotwierdzona. */
export function SpecCard({ id }: { id: string }) {
  const { state, dispatch } = useApp();
  const r = resolveSpec(id, state.specOverrides, state.profile.origin);
  const origin = state.profile.origin[r.spec.component];
  const v = state.profile.variant ? VARIANT_BY_ID[state.profile.variant] : null;
  const lead = v?.leads[id] ? { name: v.name, text: v.leads[id] } : null;
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(r.status === 'USER_MEASURED' ? r.value ?? '' : '');
  const [source, setSource] = useState(r.status === 'USER_MEASURED' ? r.source ?? '' : '');
  const uid = useId();
  const [name, en] = splitLabel(r.spec.label);
  const ok = r.status !== 'UNVERIFIED';
  return (
    <div className={`rounded-lg border bg-panel p-4 ${ok ? 'border-ok/50' : 'border-warn/60'}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <p className="min-w-0 flex-1 basis-48 font-semibold leading-snug">{name}{en && <span className="block text-base font-normal text-mute">{en}</span>}</p>
        <div className="text-right"><span className={`num block text-xl ${ok ? 'text-ok' : 'text-warn'}`}>{r.text}</span></div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge tone={ok ? 'ok' : 'warn'}>{r.warning ?? (r.status === 'VERIFIED' ? 'Z dokumentacji' : 'Potwierdzone przez Ciebie')}</Badge>
        {r.source && <span className="text-base text-mute">{r.source}</span>}
      </div>
      {!ok && r.spec.best && <p className="mt-2 text-base"><span className="font-semibold text-warn">Najlepszy trop: </span><span className="num">{r.spec.best.text}</span> <span className="text-mute">{r.spec.best.from}</span></p>}
      {!open && <button type="button" className="btn btn-quiet mt-3 w-full" onClick={() => setOpen(true)}>{ok ? 'Zmień wartość' : 'Sprawdź i wpisz'}</button>}
      {open && (
        <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'SPEC', id, value, source, at: now() }); setOpen(false); }}>
          <p className="text-base"><strong>Jak to potwierdzić:</strong> {r.spec.howToConfirm}</p>
          {origin !== 'original' && <Note tone="warn"><p className="text-base">{COMPONENT_LABELS[r.spec.component]}: {origin === 'changed' ? 'część zmieniana. Dane dla Wolfa mogą nie pasować, szukaj danych tej konkretnej części.' : 'nie wiadomo, czy to fabryczna część. Zanim użyjesz danych dla Wolfa, porównaj ją ze schematem OEM.'}</p></Note>}
          {lead && <Note tone="warn" title={`Trop dla: ${lead.name}`}><p className="num text-base">{lead.text}</p></Note>}
          {r.spec.knownLeads.length > 0 && (
            <div className="text-base text-mute"><p className="font-semibold text-warn">Tropy, niepotwierdzone</p><ul className="mt-1 list-disc space-y-1 pl-5">{r.spec.knownLeads.map((l) => <li key={l}>{l}</li>)}</ul></div>
          )}
          <label className="block" htmlFor={`${uid}-v`}>Wartość{r.spec.unit && ` (${r.spec.unit})`}</label>
          <input id={`${uid}-v`} className="field num" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" required />
          <label className="block" htmlFor={`${uid}-s`}>Skąd to wiesz?</label>
          <input id={`${uid}-s`} className="field" value={source} onChange={(e) => setSource(e.target.value)} placeholder="np. nadruk na części, serwisówka str. 170" autoComplete="off" required />
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="btn btn-main" disabled={!value.trim() || !source.trim()}>Zapisz wartość</button>
            <button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>Anuluj</button>
            {ok && <button type="button" className="btn btn-stop" onClick={() => { dispatch({ type: 'SPEC_CLEAR', id }); setValue(''); setSource(''); setOpen(false); }}>Usuń wartość</button>}
          </div>
        </form>
      )}
    </div>
  );
}
const splitLabel = (l: string): [string, string | null] => { const m = /^(.*?) \(([^()]*)\)$/.exec(l); return m ? [m[1]!, m[2]!] : [l, null]; };

export function MeasureField({ id }: { id: string }) {
  const { state, dispatch } = useApp();
  const def = MEASUREMENT_BY_ID[id]!;
  const m = state.measurements[id]!;
  const uid = useId();
  return (
    <div>
      <label htmlFor={uid} className="block font-semibold leading-snug">{def.label}</label>
      <p id={`${uid}-h`} className="text-base text-mute">{def.hint}</p>
      <div className="mt-1 flex items-center gap-2">
        <input id={uid} aria-describedby={`${uid}-h`} className={`field num text-xl ${m.value ? 'border-ok/60' : ''}`} inputMode={def.numeric ? 'decimal' : 'text'} value={m.value ?? ''} onChange={(e) => dispatch({ type: 'MEASURE', id, value: def.numeric ? e.target.value.replace(/[^\d.,]/g, '') : e.target.value })} />
        {def.unit && <span className="num w-9 text-mute">{def.unit}</span>}
      </div>
    </div>
  );
}

/** Porównanie grubości z wybitym minimum. Bez obu liczb nie ma oceny. */
function DiscVerdict({ side }: { side: 'front' | 'rear' }) {
  const { state } = useApp();
  const v = discVerdict(state.measurements[`${side}DiscThicknessMm`]?.value, state.measurements[`${side}DiscMinThicknessStamp`]?.value);
  if (!v) return null;
  return v === 'worn'
    ? <Note tone="stop" title="Tarcza do wymiany"><p>Zmierzona grubość jest na minimum albo poniżej. Nie zakładaj na nią nowych klocków.</p></Note>
    : <Note tone="ok"><p>Tarcza jest grubsza niż wybite minimum.</p></Note>;
}

export function MeasureGroup({ ids }: { ids: string[] }) {
  return (
    <>
      {ids.map((id) => <MeasureField key={id} id={id} />)}
      {ids.includes('frontDiscMinThicknessStamp') && <DiscVerdict side="front" />}
      {ids.includes('rearDiscMinThicknessStamp') && <DiscVerdict side="rear" />}
    </>
  );
}

/** Wybór rozmiaru palcem: rodzaj łba, typowe rozmiary i pole na inny. */
export function SizeEditor({ k }: { k: ToolSizeKey }) {
  const { state, dispatch } = useApp();
  const f = FASTENER_BY_KEY[k], kinds = drivesFor(f), uid = useId();
  const saved = state.toolSizes[k] ?? '', now0 = parseSize(f, saved);
  const [drive, setDrive] = useState<Drive>(now0.drive);
  const size = saved && now0.drive === drive ? now0.size : '', d = DRIVES[drive];
  const save = (v: string) => dispatch({ type: 'TOOL_SIZE', key: k, value: writeSize(f, drive, v) });
  const change = (to: Drive) => { setDrive(to); if (saved && to !== now0.drive) dispatch({ type: 'TOOL_SIZE', key: k, value: '' }); };
  return (
    <div className="space-y-3">
      {kinds.length > 1 && <Segmented<Drive> label="Jaki łeb ma śruba" value={drive} onChange={change} options={kinds.map((x) => ({ id: x, label: DRIVES[x].label }))} />}
      {d.sizes.length > 0 && (
        <div role="group" aria-label={`Rozmiar: ${d.word}`} className="grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] gap-2">
          {d.sizes.map((s) => <button key={s} type="button" aria-pressed={size === s} onClick={() => save(size === s ? '' : s)} className={`num min-h-12 rounded-md border px-1 text-lg ${size === s ? 'border-ok bg-ok/15 text-ok' : 'border-line bg-raised active:bg-line'}`}>{s}</button>)}
        </div>
      )}
      <div className="flex items-center gap-3">
        <label htmlFor={uid} className="flex-1 leading-snug">{d.sizes.length ? 'Inny rozmiar' : 'Zmierzona średnica'}</label>
        <input id={uid} className={`field num max-w-36 ${size ? 'border-ok/60' : ''}`} value={d.sizes.includes(size) ? '' : size} placeholder={d.placeholder} autoComplete="off" onChange={(e) => save(e.target.value)} />
        {drive !== 'cross' && drive !== 'torx' && <span className="num text-mute">mm</span>}
      </div>
    </div>
  );
}

/** Trop z serwisówek. Nigdy nie jest rozmiarem, dopóki ktoś go nie zmierzy. */
export function SizeLeads({ k }: { k: ToolSizeKey }) {
  const leads = sizeLeads(FASTENER_BY_KEY[k]);
  if (!leads.length) return null;
  return <div className="text-base text-mute"><p className="font-semibold text-warn">Trop z innych wersji Wolfa, do sprawdzenia</p><ul className="mt-1 list-disc space-y-1 pl-5">{leads.map((l) => <li key={l}>{l}</li>)}</ul></div>;
}

export function HowTo({ drive }: { drive: Drive }) {
  const h = HOW[drive];
  return (
    <div className="space-y-2">
      <p className="text-base text-mute">Czym: {h.tool.charAt(0).toLowerCase() + h.tool.slice(1)}.</p>
      <ol className="space-y-2">{h.steps.map((s, i) => <li key={s} className="flex gap-3 leading-snug"><span className="num text-wolf">{i + 1}</span><span>{s}</span></li>)}</ol>
      {h.without && <p className="border-l-2 border-wolf pl-3 text-mute">{h.without}</p>}
    </div>
  );
}

/** Wiersz z jedną śrubą: nazwa, rozmiar albo brak, dotknięcie prowadzi do pomiaru na modelu. */
export function FastenerRow({ k, job }: { k: ToolSizeKey; job: ModuleId }) {
  const { state } = useApp();
  const f = FASTENER_BY_KEY[k], v = state.toolSizes[k];
  return (
    <button type="button" onClick={() => go(`zmierz/${k}/${job}`)} className={`flex min-h-14 w-full items-center gap-3 rounded-md border px-3 py-2 text-left leading-snug active:bg-line ${v ? 'border-ok/50 bg-ok/8' : 'border-line bg-raised'}`}>
      <span className="min-w-0 flex-1">{shortName(f)}{f.hidden && !v && <span className="block text-base text-mute">{f.hidden}</span>}</span>
      <span className={`shrink-0 text-right font-semibold ${v ? 'num text-ok' : 'text-warn'}`}>{v ? sizeText(f, v) : 'zmierz'}</span><Icon name="next" className="size-5 text-mute" />
    </button>
  );
}

/** Ta sama śruba w ustawieniach: rozwijana, z polem i skrótem do pokazu 3D. */
export function FastenerCard({ k }: { k: ToolSizeKey }) {
  const { state } = useApp();
  const f = FASTENER_BY_KEY[k], v = state.toolSizes[k];
  const [open, setOpen] = useState(false);
  return (
    <div className={`rounded-lg border bg-panel ${v ? 'border-ok/50' : 'border-warn/60'}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left leading-snug">
        <span className="min-w-0 flex-1 font-semibold">{shortName(f)}</span><span className={v ? 'num text-ok' : 'text-warn'}>{v ? sizeText(f, v) : 'brak'}</span><Icon name={open ? 'up' : 'down'} className="size-5 text-mute" />
      </button>
      {open && (
        <div className="space-y-4 px-4 pb-4">
          {f.hidden && <p className="text-mute">{f.hidden}</p>}{f.note && <p>{f.note}</p>}
          <SizeEditor k={k} />
          <button type="button" className="btn btn-quiet w-full" onClick={() => go(`zmierz/${k}`)}><Icon name="play" className="size-5" />Pokaż, jak to zmierzyć</button>
          <SizeLeads k={k} />
        </div>
      )}
    </div>
  );
}

const Choice = ({ on, onClick, children, tone = 'wolf' }: { on: boolean; onClick: () => void; children: React.ReactNode; tone?: 'wolf' | 'stop' | 'ok' }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`btn w-full justify-start border ${on ? { wolf: 'border-wolf bg-wolf/15 text-wolf', stop: 'border-stop bg-stop/15 text-stop', ok: 'border-ok bg-ok/15 text-ok' }[tone] : 'border-line bg-raised'}`}>{children}</button>
);

export function ForkLeakPicker() {
  const { state, dispatch } = useApp();
  const opts: { id: ForkLeak; label: string }[] = [{ id: 'none', label: 'Obie suche' }, { id: 'left', label: 'Cieknie lewa' }, { id: 'right', label: 'Cieknie prawa' }, { id: 'both', label: 'Ciekną obie' }];
  return (
    <fieldset><legend className="mb-2 font-semibold">Stan lag</legend>
      <div className="grid grid-cols-2 gap-2">{opts.map((o) => <Choice key={o.id} on={state.forkLeak === o.id} tone={o.id === 'none' ? 'ok' : 'stop'} onClick={() => dispatch({ type: 'FORK_LEAK', leak: o.id })}>{o.label}</Choice>)}</div>
    </fieldset>
  );
}

export function RearBrakePicker() {
  const { state, dispatch } = useApp();
  const rear = state.profile.rear;
  const set = (r: RearBrake) => dispatch({ type: 'PROFILE', patch: { rear: r } });
  return (
    <fieldset className="space-y-2"><legend className="mb-2 font-semibold">Tylny hamulec</legend>
      <Choice on={rear === 'disc_confirmed'} tone="ok" onClick={() => set('disc_confirmed')}>Tarcza, sprawdzone w dzień</Choice>
      <Choice on={rear === 'drum_confirmed'} onClick={() => set('drum_confirmed')}>Bęben, sprawdzone w dzień</Choice>
      <Choice on={rear === 'disc_visible_verify_in_daylight'} onClick={() => set('disc_visible_verify_in_daylight')}>Jeszcze nie sprawdzone</Choice>
      {rear === 'disc_visible_verify_in_daylight' && <Note tone="warn" title="Tarcza widoczna na zdjęciu"><p>Potwierdź ją w dzień. Do tego czasu nie zamawiaj klocków na tył.</p></Note>}
    </fieldset>
  );
}

export function OriginPicker() {
  const { state, dispatch } = useApp();
  const { origin, changesNote } = state.profile;
  const uid = useId();
  return (
    <div className="space-y-4">
      {(Object.keys(COMPONENT_LABELS) as Component[]).map((c) => (
        <div key={c}><p className="mb-1 font-semibold">{COMPONENT_LABELS[c]}</p>
          <Segmented<Origin> label={COMPONENT_LABELS[c]} value={origin[c]} onChange={(o) => dispatch({ type: 'PROFILE', patch: { origin: { ...origin, [c]: o } } })}
            options={[{ id: 'original', label: 'Oryginał' }, { id: 'changed', label: 'Zmieniane' }, { id: 'unknown', label: 'Nie wiem' }]} /></div>
      ))}
      <div><label htmlFor={uid} className="font-semibold">Co wiesz o przeróbkach</label>
        <textarea id={uid} rows={3} className="field mt-1 py-2" value={changesNote} onChange={(e) => dispatch({ type: 'PROFILE', patch: { changesNote: e.target.value } })} /></div>
    </div>
  );
}
