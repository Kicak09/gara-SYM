import { useId, useState } from 'react';
import { mechanicBrief } from '../engine/brief';
import { dateText, go, now, useApp } from '../hooks/app';
import { hosted } from '../hooks/host';
import { ConfirmButton, Icon, Note, PageTitle } from '../components/ui';

export function Log() {
  const { state, dispatch } = useApp();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const uid = useId();
  return (
    <div className="space-y-8">
      <PageTitle sub="Co było robione, kiedy i przy jakim przebiegu.">Dziennik</PageTitle>
      {state.redFlags.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl text-stop">Otwarte problemy</h2>
          {state.redFlags.map((f) => (
            <div key={f.id} className="rounded-lg border border-stop bg-stop/12 p-4">
              <p className="font-semibold">{f.label}</p><p>{f.action}</p>{f.note && <p className="text-mute">{f.note}</p>}
              <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn btn-main" onClick={() => go(`dziennik/${encodeURIComponent(f.id)}`)}>Notatka dla mechanika</button><ConfirmButton label="Problem rozwiązany" confirmLabel="Tak, zdejmij flagę" onConfirm={() => dispatch({ type: 'FLAG_CLEAR', id: f.id })} /></div>
            </div>
          ))}
        </section>
      )}
      <button type="button" className="btn btn-quiet w-full" onClick={() => go('dziennik/ogolna')}>Ogólna notatka dla mechanika</button>
      <form className="panel space-y-3" onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'LOG_ADD', title: title.trim(), note: note.trim(), at: now() }); setTitle(''); setNote(''); }}>
        <h2 className="text-2xl">Nowy wpis</h2>
        <div><label htmlFor={`${uid}-t`} className="font-semibold">Co zrobione</label><input id={`${uid}-t`} className="field mt-1" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
        <div><label htmlFor={`${uid}-n`} className="font-semibold">Szczegóły (opcjonalnie)</label><textarea id={`${uid}-n`} rows={3} className="field mt-1 py-2" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <div><label htmlFor={`${uid}-k`} className="font-semibold">Przebieg (km)</label><input id={`${uid}-k`} className="field num mt-1" inputMode="numeric" value={state.profile.odometerKm} onChange={(e) => dispatch({ type: 'PROFILE', patch: { odometerKm: e.target.value.replace(/\D/g, '') } })} /></div>
        <button type="submit" className="btn btn-main" disabled={!title.trim()}>Dodaj wpis</button>
      </form>
      <section>
        <h2 className="mb-3 text-2xl">Historia</h2>
        {state.log.length === 0 ? <p className="text-mute">Pusto. Zamknięte prace dopiszą się same.</p> : (
          <ol className="space-y-3">{state.log.map((l) => (
            <li key={l.id} className="border-l-2 border-wolf pl-4">
              <p className="text-base text-mute">{dateText(l.at)}{l.odometerKm && <>, <span className="num">{l.odometerKm} km</span></>}</p>
              <p className="font-semibold">{l.title}</p>{l.note && <p className="whitespace-pre-line">{l.note}</p>}
              <ConfirmButton className="min-h-12 text-base text-mute underline" label="Usuń wpis" confirmLabel="Tak, usuń wpis" onConfirm={() => dispatch({ type: 'LOG_DELETE', id: l.id })} />
            </li>))}</ol>
        )}
      </section>
    </div>
  );
}

export function Brief({ flagId }: { flagId: string }) {
  const { state } = useApp();
  const flag = state.redFlags.find((f) => f.id === flagId) ?? null;
  const text = mechanicBrief(state, flag);
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  return (
    <div className="space-y-5">
      <button type="button" onClick={() => go('dziennik')} className="-ml-2 flex min-h-12 items-center gap-1 px-2 font-semibold text-mute"><Icon name="back" /> Dziennik</button>
      <PageTitle sub="Skopiuj i wyślij albo pokaż na miejscu. Bez VIN i danych osobowych.">Notatka dla mechanika</PageTitle>
      {flag && <Note tone="stop" title={flag.label}><p>{flag.action}</p></Note>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied('yes'); } catch { setCopied('failed'); } }}>{copied === 'yes' ? 'Skopiowane' : 'Kopiuj notatkę'}</button>
        {!hosted() && typeof navigator.share === 'function' && <button type="button" className="btn btn-quiet" onClick={() => void navigator.share({ text }).catch(() => undefined)}>Wyślij</button>}
      </div>
      {copied === 'failed' && <Note tone="warn"><p>Przeglądarka nie pozwala kopiować. Przytrzymaj tekst i zaznacz go ręcznie.</p></Note>}
      <pre className="panel whitespace-pre-wrap font-sans text-base leading-relaxed select-all">{text}</pre>
    </div>
  );
}
