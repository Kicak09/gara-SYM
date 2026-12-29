import type { ModuleDef } from '../types';
import { BASIC_JOBS } from '../data/procedures';
import { GROUPS, MANUAL_JOBS } from '../data/procedures/manual';
import { resolveSpec } from '../data/specs';
import { TOOL_CATEGORIES, type ToolItem } from '../data/tools';
import { TOOL_SIZE_LABELS } from '../data/measurements';
import { bagFor, workableModules } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { CheckRow, ConfirmButton, Note, PageTitle } from '../components/ui';
import { RearBrakePicker } from '../components/fields';

export function Bag() {
  const { state, dispatch } = useApp();
  const rear = state.profile.rear;
  const items = bagFor(state.selectedModules, rear);
  const packed = items.filter((t) => state.packed.includes(t.id)).length;
  const allowed = workableModules(rear);
  const toggle = <T extends string>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const pick = (jobs: ModuleDef[]) => (
    <div className="grid gap-2 sm:grid-cols-2">
      {jobs.filter((m) => allowed.includes(m.id)).map((m) => (
        <CheckRow key={m.id} checked={state.selectedModules.includes(m.id)} onChange={() => dispatch({ type: 'PATCH', patch: { selectedModules: toggle(state.selectedModules, m.id) } })}>{m.short}</CheckRow>
      ))}
    </div>
  );
  return (
    <div className="space-y-8">
      <PageTitle sub="Wszystko, co trzeba znieść na dół, zanim odkręcisz pierwszą śrubę.">Torba</PageTitle>
      <section>
        <h2 className="mb-2 text-2xl">Co robisz dziś?</h2>
        {pick(BASIC_JOBS)}
        <h3 className="mt-5 mb-2 text-xl">Z zakładki Serwis</h3>
        <div className="space-y-2">
          {GROUPS.map((g) => {
            const jobs = MANUAL_JOBS.filter((m) => m.group === g.id), n = jobs.filter((m) => state.selectedModules.includes(m.id)).length;
            return (
              <details key={g.id} className="rounded-lg border border-line">
                <summary className="flex min-h-14 items-center justify-between gap-3 px-4"><span className="font-semibold">{g.label}</span>{n > 0 && <span className="text-wolf">wybrane: {n}</span>}</summary>
                <div className="p-3 pt-0">{pick(jobs)}</div>
              </details>
            );
          })}
        </div>
        <details className="mt-2 rounded-lg border border-line">
          <summary className="flex min-h-14 items-center justify-between gap-3 px-4"><span className="font-semibold">Tylna tarcza</span><span className="text-mute">{rear === 'drum_confirmed' ? 'nie, bęben' : rear === 'disc_confirmed' ? 'tak' : 'do potwierdzenia'}</span></summary>
          <div className="p-4 pt-0"><RearBrakePicker /></div>
        </details>
      </section>

      {items.length === 0 ? <Note tone="warn"><p>Zaznacz pracę, a lista się ułoży.</p></Note> : (
        <>
          <div className="sticky top-0 z-10 -mx-4 bg-bg/95 px-4 py-3 lg:top-16">
            <p className="flex items-baseline justify-between font-semibold"><span>{packed === items.length ? 'Spakowane w całości' : 'Spakowane'}</span><span className="num text-xl text-wolf">{packed}/{items.length}</span></p>
            <div className="mt-1 h-2 overflow-hidden rounded bg-raised"><div className={`h-full ${packed === items.length ? 'bg-ok' : 'bg-wolf'}`} style={{ width: `${(packed / items.length) * 100}%` }} /></div>
          </div>
          {TOOL_CATEGORIES.map((c) => {
            const list = items.filter((t) => t.category === c.id);
            if (!list.length) return null;
            return (
              <section key={c.id}>
                <h2 className="mb-2 text-2xl">{c.label}</h2>
                {c.id === 'parts' && <p className="mb-2 text-mute">Motocykl był przerabiany. Kupuj po zdjętej części i wymiarze, nie po samym numerze.</p>}
                <div className="space-y-2">{list.map((t) => <CheckRow key={t.id} checked={state.packed.includes(t.id)} onChange={() => dispatch({ type: 'PATCH', patch: { packed: toggle(state.packed, t.id) } })} sub={<Details t={t} />}>{t.label}</CheckRow>)}</div>
              </section>
            );
          })}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-quiet" onClick={() => go('pomiary/klucze')}>Uzupełnij rozmiary kluczy</button>
            {packed > 0 && <ConfirmButton label="Rozpakuj wszystko" confirmLabel="Tak, odznacz całą listę" onConfirm={() => dispatch({ type: 'PATCH', patch: { packed: [] } })} />}
          </div>
        </>
      )}
    </div>
  );
}

function Details({ t }: { t: ToolItem }) {
  const { state } = useApp();
  const unknown = t.sizes?.filter((k) => !state.toolSizes[k]) ?? [];
  return (
    <>
      {t.note && <span className="block">{t.note}</span>}
      {t.sizes?.filter((k) => state.toolSizes[k]).map((k) => <span key={k} className="block">{TOOL_SIZE_LABELS[k]}: <span className="num text-ok">{state.toolSizes[k]}</span></span>)}
      {unknown.length > 0 && <span className="block text-warn">Rozmiar do sprawdzenia: {unknown.map((k) => TOOL_SIZE_LABELS[k].toLowerCase()).join(', ')}</span>}
      {t.specs?.map((id) => {
        const r = resolveSpec(id, state.specOverrides, state.profile.origin);
        return <span key={id} className="block">{r.spec.label.replace(/ \([^()]*\)$/, '')}: <span className={`num ${r.warning ? 'text-warn' : 'text-ok'}`}>{r.warning ?? r.text}</span></span>;
      })}
    </>
  );
}
