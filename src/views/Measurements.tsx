import { useId } from 'react';
import type { ModuleId, PartKey, ToolSizeKey } from '../types';
import { BASIC_JOBS, MODULES } from '../data/procedures';
import { GROUPS, MANUAL_JOBS } from '../data/procedures/manual';
import { isConfirmed, SPECS } from '../data/specs';
import { MEASUREMENTS, PART_LABELS, TOOL_SIZE_LABELS } from '../data/measurements';
import { workableModules } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { PageTitle, Segmented } from '../components/ui';
import { MeasureGroup, SpecCard, ToolSizeField } from '../components/fields';

type Tab = 'pomiary' | 'dane' | 'klucze';
const PARTS: Record<PartKey, ModuleId> = {
  forkOilSealBrandAndCode: 'forks', forkDustSealBrandAndCode: 'forks', forkOilBrandAndViscosity: 'forks',
  frontBrakePadsBrandAndCode: 'pads_front', rearBrakePadsBrandAndCode: 'pads_rear', brakeFluidBrand: 'fluid_front',
};

export function Measurements({ sub }: { sub?: string }) {
  const { state } = useApp();
  const tab: Tab = sub === 'dane' || sub === 'klucze' ? sub : 'pomiary';
  const allowed = workableModules(state.profile.rear);
  const mods = MODULES.filter((m) => allowed.includes(m.id));
  const shown = SPECS.filter((s) => s.modules.some((m) => allowed.includes(m)));
  const ok = shown.filter((s) => isConfirmed(s.id, state.specOverrides, state.profile.origin)).length;
  const seen = new Set<string>();
  const sections: { label: string; ids: ModuleId[] }[] = [...BASIC_JOBS.map((m) => ({ label: m.short, ids: [m.id] })), ...GROUPS.map((g) => ({ label: `Serwis: ${g.label.toLowerCase()}`, ids: MANUAL_JOBS.filter((m) => m.group === g.id).map((m) => m.id) }))].map((x) => ({ ...x, ids: x.ids.filter((id) => allowed.includes(id)) }));
  return (
    <div className="space-y-6">
      <PageTitle sub="Liczby z Twojego motocykla są ważniejsze niż katalog.">Pomiary</PageTitle>
      <Segmented<Tab> label="Rodzaj danych" value={tab} onChange={(t) => go(`pomiary/${t}`)} options={[{ id: 'pomiary', label: 'Pomiary' }, { id: 'dane', label: 'Momenty i płyny' }, { id: 'klucze', label: 'Klucze i części' }]} />

      {tab === 'pomiary' && mods.map((m) => {
        const ids = MEASUREMENTS.filter((x) => x.modules.includes(m.id)).map((x) => x.id);
        return ids.length > 0 && <section key={m.id} className="panel space-y-5"><h2 className="text-2xl">{m.short}</h2><MeasureGroup ids={ids} /></section>;
      })}

      {tab === 'dane' && (
        <>
          <p className="text-mute">Potwierdzone: <span className="num text-ink">{ok}/{shown.length}</span>. Wartość wpisuj razem ze źródłem. Bez niego zostaje oznaczona jako niepewna.</p>
          {sections.map((x) => {
            const list = shown.filter((s) => s.modules.some((m) => x.ids.includes(m)) && !seen.has(s.id));
            list.forEach((s) => seen.add(s.id));
            return list.length > 0 && <section key={x.label}><h2 className="mb-3 text-2xl">{x.label}</h2><div className="grid items-start gap-3 lg:grid-cols-2">{list.map((s) => <SpecCard key={s.id} id={s.id} />)}</div></section>;
          })}
        </>
      )}

      {tab === 'klucze' && (
        <>
          <section className="panel space-y-4"><h2 className="text-2xl">Rozmiary kluczy</h2>
            {(Object.keys(TOOL_SIZE_LABELS) as ToolSizeKey[]).filter((k) => !k.startsWith('rear') || allowed.includes('pads_rear')).map((k) => <ToolSizeField key={k} k={k} />)}
          </section>
          <section className="panel space-y-4"><h2 className="text-2xl">Części, które już mam</h2>
            {(Object.keys(PARTS) as PartKey[]).filter((k) => allowed.includes(PARTS[k])).map((k) => <PartField key={k} k={k} />)}
          </section>
        </>
      )}
    </div>
  );
}

function PartField({ k }: { k: PartKey }) {
  const { state, dispatch } = useApp();
  const uid = useId();
  const parts = state.profile.parts;
  return (
    <div><label htmlFor={uid} className="font-semibold">{PART_LABELS[k]}</label>
      <input id={uid} className="field mt-1" value={parts[k]} placeholder="marka i numer" onChange={(e) => dispatch({ type: 'PROFILE', patch: { parts: { ...parts, [k]: e.target.value } } })} /></div>
  );
}
