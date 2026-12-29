import { useId, useMemo, useState } from 'react';
import type { ModuleId, PartKey } from '../types';
import { BASIC_JOBS, MODULE_BY_ID, MODULES } from '../data/procedures';
import { GROUPS, MANUAL_JOBS } from '../data/procedures/manual';
import { FASTENER_GROUPS, FASTENERS } from '../data/fasteners';
import { isConfirmed, SPECS } from '../data/specs';
import { MEASUREMENTS, PART_LABELS } from '../data/measurements';
import { VARIANT_BY_ID } from '../data/variants';
import { completeness, stepOfMeasure, type Count } from '../engine/prepare';
import { workableModules } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { CheckRow, Icon, Note, PageTitle, Segmented } from '../components/ui';
import { FastenerCard, MeasureGroup, RearBrakePicker, SpecCard } from '../components/fields';

type Tab = 'klucze' | 'pomiary' | 'dane' | 'motocykl';
const TABS: { id: Tab; label: string }[] = [{ id: 'klucze', label: 'Klucze' }, { id: 'pomiary', label: 'Pomiary' }, { id: 'dane', label: 'Momenty i płyny' }, { id: 'motocykl', label: 'Części' }];
const PARTS: Record<PartKey, ModuleId> = {
  forkOilSealBrandAndCode: 'forks', forkDustSealBrandAndCode: 'forks', forkOilBrandAndViscosity: 'forks',
  frontBrakePadsBrandAndCode: 'pads_front', rearBrakePadsBrandAndCode: 'pads_rear', brakeFluidBrand: 'fluid_front',
};

/** Jedno miejsce na wszystkie dane, których aplikacja potrzebuje, żeby dobrać narzędzia i części. */
export function Settings({ sub, job }: { sub?: string; job?: string }) {
  const { state } = useApp();
  const tab: Tab = TABS.some((t) => t.id === sub) ? (sub as Tab) : 'klucze';
  const allowed = workableModules(state.profile.rear), one = job && job in MODULE_BY_ID ? (job as ModuleId) : null, jobs = one ? [one] : allowed;
  const [only, setOnly] = useState(false);
  const c = completeness(state, jobs), uid = useId();
  const to = (t: Tab, j: string | null) => go(`ustawienia/${t}${j ? `/${j}` : ''}`);
  // Lista braków jest zamrożona do zmiany widoku, żeby pole nie znikało po pierwszej wpisanej cyfrze.
  const missing = useMemo(() => new Set([
    ...FASTENERS.filter((f) => !state.toolSizes[f.key]).map((f) => f.key), ...MEASUREMENTS.filter((m) => !state.measurements[m.id]?.value).map((m) => m.id),
    ...SPECS.filter((s) => !isConfirmed(s.id, state.specOverrides, state.profile.origin)).map((s) => s.id),
  ]), [tab, job, only]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = (id: string) => !only || missing.has(id);
  const any = (list: ModuleId[]) => list.some((m) => jobs.includes(m));
  return (
    <div className="space-y-6">
      <PageTitle sub="Liczby z Twojego motocykla. Od nich zależy, jakie klucze, płyny i części wybierze aplikacja.">Ustawienia</PageTitle>

      <section className="panel space-y-4">
        <div>
          <label htmlFor={uid} className="font-semibold">Dane do pracy</label>
          <select id={uid} className="field mt-1" value={one ?? ''} onChange={(e) => to(tab, e.target.value || null)}>
            <option value="">Wszystkie prace</option>
            <optgroup label="Podstawowe">{BASIC_JOBS.filter((m) => allowed.includes(m.id)).map((m) => <option key={m.id} value={m.id}>{m.short}</option>)}</optgroup>
            {GROUPS.map((g) => <optgroup key={g.id} label={`Serwis: ${g.label.toLowerCase()}`}>{MANUAL_JOBS.filter((m) => m.group === g.id && allowed.includes(m.id)).map((m) => <option key={m.id} value={m.id}>{m.short}</option>)}</optgroup>)}
          </select>
        </div>
        <div className="space-y-2"><Bar label="Klucze i śruby" c={c.sizes} /><Bar label="Pomiary" c={c.measures} /><Bar label="Momenty, płyny, wymiary" c={c.specs} /></div>
        {one && <button type="button" className="btn btn-quiet w-full" onClick={() => go(`praca/${one}`)}><Icon name="back" className="size-5" />Wróć do: {MODULE_BY_ID[one].short}</button>}
      </section>

      <Segmented<Tab> label="Rodzaj danych" value={tab} onChange={(t) => to(t, one)} options={TABS} />
      {tab !== 'motocykl' && <CheckRow checked={only} onChange={() => setOnly(!only)}>Pokaż tylko to, czego brakuje</CheckRow>}

      {tab === 'klucze' && (
        <>
          <p className="text-mute">Zmierz łeb albo przymierz klucz i zapisz rozmiar. Przy każdej śrubie jest pokaz na modelu.</p>
          <Sections empty={c.sizes.total === 0 ? 'W tej pracy nic się nie odkręca.' : 'Wszystkie rozmiary są wpisane.'} list={FASTENER_GROUPS.map((g) => ({ label: g.label, items: FASTENERS.filter((f) => f.group === g.id && any(f.jobs) && show(f.key)) }))} render={(f) => <FastenerCard key={f.key} k={f.key} />} />
        </>
      )}

      {tab === 'pomiary' && (
        <Sections empty={c.measures.total === 0 ? 'Ta praca nie wymaga zapisanych pomiarów.' : 'Wszystkie pomiary są wpisane.'}
          list={MODULES.filter((m) => jobs.includes(m.id)).map((m) => ({ label: m.short, mod: m, items: MEASUREMENTS.filter((x) => (one ? x.modules.includes(m.id) : x.modules.find((y) => jobs.includes(y)) === m.id) && show(x.id)) })).map((s) => ({ label: s.label, items: s.items.map((x) => ({ ...x, mod: s.mod })) }))}
          render={(x) => {
            const step = stepOfMeasure(x.mod, x.id);
            return <div key={x.id} className="panel space-y-3"><MeasureGroup ids={[x.id]} />{step && <button type="button" className="btn btn-quiet w-full" onClick={() => go(`praca/${x.mod.id}/podglad/${step.id}`)}><Icon name="play" className="size-5" />Pokaż na modelu: krok {x.mod.steps.indexOf(step) + 1}</button>}</div>;
          }} />
      )}

      {tab === 'dane' && (
        <>
          <p className="text-mute">Wartość wpisuj razem ze źródłem. Bez niego zostaje oznaczona jako niepewna.</p>
          <Sections empty={c.specs.total === 0 ? 'Ta praca nie potrzebuje żadnych wartości.' : 'Wszystkie wartości są potwierdzone.'} list={specSections(jobs).map((x) => ({ label: x.label, items: SPECS.filter((s) => x.ids.includes(s.id) && show(s.id)) }))} render={(s) => <SpecCard key={s.id} id={s.id} />} />
        </>
      )}

      {tab === 'motocykl' && (
        <>
          <section className="space-y-2">
            <h2 className="text-2xl">Wersja i kopia danych</h2>
            <Line to="wersja" title="Wersja motocykla" sub={state.profile.variant ? VARIANT_BY_ID[state.profile.variant].name : 'Jeszcze niewybrana'} />
            <Line to="motocykl" title="Kod typu, przeróbki, zdjęcia, kopia danych" sub={state.profile.oemModelCode ? `Kod typu: ${state.profile.oemModelCode}` : 'Kod typu jeszcze niewpisany'} />
          </section>
          <section className="panel"><RearBrakePicker /></section>
          <section className="panel space-y-4"><h2 className="text-2xl">Części, które już mam</h2>
            {(Object.keys(PARTS) as PartKey[]).filter((k) => jobs.includes(PARTS[k])).map((k) => <PartField key={k} k={k} />)}
            {!Object.values(PARTS).some((m) => jobs.includes(m)) && <p className="text-mute">Przy tej pracy nie ma części do zapisania.</p>}
          </section>
        </>
      )}
    </div>
  );
}

/** Każda wartość tylko raz, w pierwszym dziale, który jej używa. */
function specSections(jobs: ModuleId[]): { label: string; ids: string[] }[] {
  const seen = new Set<string>();
  const groups = [...BASIC_JOBS.map((m) => ({ label: m.short, mods: [m.id] })), ...GROUPS.map((g) => ({ label: `Serwis: ${g.label.toLowerCase()}`, mods: MANUAL_JOBS.filter((m) => m.group === g.id).map((m) => m.id) }))];
  return groups.map((g) => {
    const mods = g.mods.filter((m) => jobs.includes(m)), ids = SPECS.filter((s) => !seen.has(s.id) && s.modules.some((m) => mods.includes(m))).map((s) => s.id);
    ids.forEach((id) => seen.add(id)); return { label: g.label, ids };
  });
}

function Sections<T>({ list, render, empty }: { list: { label: string; items: T[] }[]; render: (x: T) => React.ReactNode; empty: string }) {
  const full = list.filter((s) => s.items.length > 0);
  if (!full.length) return <Note tone="ok"><p>{empty}</p></Note>;
  return <>{full.map((s) => <section key={s.label}><h2 className="mb-3 text-2xl">{s.label}</h2><div className="grid items-start gap-3 lg:grid-cols-2">{s.items.map(render)}</div></section>)}</>;
}

function Bar({ label, c }: { label: string; c: Count }) {
  if (!c.total) return null;
  const all = c.done === c.total;
  return (
    <div><p className="flex justify-between gap-3 leading-tight"><span>{label}</span><span className={`num ${all ? 'text-ok' : 'text-warn'}`}>{c.done}/{c.total}</span></p>
      <div className="mt-1 h-2 overflow-hidden rounded bg-raised"><div className={`h-full ${all ? 'bg-ok' : 'bg-wolf'}`} style={{ width: `${(c.done / c.total) * 100}%` }} /></div></div>
  );
}

const Line = ({ to, title, sub }: { to: string; title: string; sub: string }) => (
  <button type="button" onClick={() => go(to)} className="flex w-full items-center gap-4 rounded-lg bg-panel p-4 text-left active:bg-raised"><span className="flex-1"><span className="block font-semibold leading-snug">{title}</span><span className="text-mute">{sub}</span></span><Icon name="next" /></button>
);

function PartField({ k }: { k: PartKey }) {
  const { state, dispatch } = useApp();
  const uid = useId();
  const parts = state.profile.parts;
  return (
    <div><label htmlFor={uid} className="font-semibold">{PART_LABELS[k]}</label>
      <input id={uid} className="field mt-1" value={parts[k]} placeholder="marka i numer" onChange={(e) => dispatch({ type: 'PROFILE', patch: { parts: { ...parts, [k]: e.target.value } } })} /></div>
  );
}
