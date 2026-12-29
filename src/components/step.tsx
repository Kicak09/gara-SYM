import { useState } from 'react';
import type { ModuleDef, Step } from '../types';
import { BLEED_METHODS } from '../data/procedures';
import { SLOT_BY_ID } from '../data/photos';
import { go, now, useApp } from '../hooks/app';
import { usePhotos } from '../hooks/usePhotos';
import { CheckRow, ConfirmButton, Icon, Segmented } from './ui';

export function Confirms({ mod, step }: { mod: ModuleDef; step: Step }) {
  const { state, dispatch } = useApp();
  const got = state.progress[mod.id].confirms[step.id] ?? [];
  return <div className="space-y-2">{step.confirm!.map((c, index) => <CheckRow key={c} checked={got.includes(index)} onChange={() => dispatch({ type: 'CONFIRM', module: mod.id, step: step.id, index })}>{c}</CheckRow>)}</div>;
}

export function FlagButtons({ mod, step }: { mod: ModuleDef; step: Step }) {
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

export function StepPhotos({ step }: { step: Step }) {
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

export function BleedSteps() {
  const { state, dispatch } = useApp();
  const m = BLEED_METHODS[state.bleedMethod];
  return (
    <div className="space-y-4">
      <Segmented label="Metoda" value={state.bleedMethod} onChange={(bleedMethod) => dispatch({ type: 'PATCH', patch: { bleedMethod } })} options={[{ id: 'classic', label: 'Pompowanie' }, { id: 'check_valve', label: 'Zaworek' }, { id: 'syringe', label: 'Strzykawka' }]} />
      <ol className="max-w-prose space-y-3">{m.steps.map((s, n) => <li key={s} className="flex gap-3 text-lg leading-snug"><span className="num mt-0.5 text-wolf">{n + 1}</span>{s}</li>)}</ol>
    </div>
  );
}
