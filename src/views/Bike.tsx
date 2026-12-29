import { useId, useState } from 'react';
import type { AppState, BikeProfile } from '../types';
import { VARIANT_BY_ID } from '../data/variants';
import { exportJson, parseImport, putPhoto, type StoredPhoto } from '../engine/storage';
import { go, now, useApp } from '../hooks/app';
import { notifyPhotos, usePhotos } from '../hooks/usePhotos';
import { BikeView } from '../components/BikeView';
import { OriginPicker, RearBrakePicker } from '../components/fields';
import { CheckRow, ConfirmButton, Icon, Note, PageTitle, Segmented } from '../components/ui';
import { PhotoInput } from '../components/step';

type TextKey = { [K in keyof BikeProfile]: BikeProfile[K] extends string ? K : never }[keyof BikeProfile];

function Field({ k, label, hint, mono, numeric }: { k: Exclude<TextKey, 'fuelSystem' | 'rear'>; label: string; hint?: string; mono?: boolean; numeric?: boolean }) {
  const { state, dispatch } = useApp();
  const uid = useId();
  return (
    <div>
      <label htmlFor={uid} className="font-semibold">{label}</label>
      {hint && <p id={`${uid}-h`} className="text-base text-mute">{hint}</p>}
      <input id={uid} aria-describedby={hint ? `${uid}-h` : undefined} className={`field mt-1 ${mono ? 'num' : ''}`} autoComplete="off" autoCapitalize={mono ? 'characters' : undefined} inputMode={numeric ? 'numeric' : 'text'}
        value={state.profile[k]} onChange={(e) => dispatch({ type: 'PROFILE', patch: { [k]: numeric ? e.target.value.replace(/\D/g, '') : e.target.value } })} />
    </div>
  );
}

export function Bike() {
  const { state, dispatch } = useApp();
  const p = state.profile;
  return (
    <div className="space-y-10">
      <PageTitle sub="SYM Wolf 125 SB125Ni, 2012, żółty, z akcesoryjnym wydechem.">Motocykl</PageTitle>
      <BikeView editable />

      <section>
        <h2 className="mb-3 text-3xl">Wersja</h2>
        <button type="button" onClick={() => go('wersja')} className="flex w-full items-center gap-4 rounded-lg bg-panel p-4 text-left active:bg-raised">
          <Icon name="bike" className="size-8 text-wolf" />
          <span className="flex-1"><span className="block font-head text-2xl">{p.variant ? VARIANT_BY_ID[p.variant].name : 'Jeszcze niewybrana'}</span><span className="text-mute">{p.variant ? 'Zobacz porównanie albo zmień.' : 'Porównaj makiety i wskaż swoją.'}</span></span><Icon name="next" />
        </button>
      </section>

      <section className="space-y-5">
        <h2 className="text-3xl">Dane egzemplarza</h2>
        <Field k="oemModelCode" mono label="Kod typu" hint="Z tabliczki na ramie albo z pól D.2 w dowodzie (typ, wariant, wersja)." />
        <div><p className="mb-1 font-semibold">Zasilanie</p>
          <Segmented label="Zasilanie" value={p.fuelSystem} onChange={(fuelSystem) => dispatch({ type: 'PROFILE', patch: { fuelSystem } })} options={[{ id: 'EFI', label: 'Wtrysk' }, { id: 'CARBURETOR', label: 'Gaźnik' }, { id: 'UNVERIFIED', label: 'Nie wiem' }]} /></div>
        <Field k="odometerKm" mono numeric label="Przebieg (km)" />
        <Field k="exhaustBrand" label="Marka wydechu" hint="Naklejka na tłumiku." />
        <Field k="frontLiftingMethod" label="Jak podnosisz przód" hint="Zapisz sprawdzony punkt podparcia, żeby następnym razem nie szukać." />
        <Field k="vin" mono label="VIN (opcjonalnie)" hint="Zostaje w tym telefonie i w pliku kopii. Nie trafia do notatki dla mechanika." />
      </section>

      <section className="space-y-4"><h2 className="text-3xl">Hamulec z tyłu</h2><RearBrakePicker /></section>
      <section className="space-y-4"><h2 className="text-3xl">Oryginał czy przeróbka</h2><p className="text-mute">Przy części zmienianej aplikacja nie uznaje danych dla Wolfa za pewne.</p><OriginPicker /></section>
      <section className="space-y-3">
        <h2 className="text-3xl">Zapiski i bezpieczeństwo</h2>
        {[['dziennik', 'book', 'Dziennik prac', 'Co i kiedy było zrobione, notatki dla mechanika.'], ['bhp', 'flag', 'Bezpieczeństwo i odpady', 'Rozlany płyn, stary olej, PSZOK.']].map(([to, icon, title, sub]) => (
          <button key={to} type="button" onClick={() => go(to!)} className="flex w-full items-center gap-4 rounded-lg bg-panel p-4 text-left active:bg-raised"><Icon name={icon!} className="size-8 text-wolf" /><span className="flex-1"><span className="block font-head text-2xl">{title}</span><span className="text-mute">{sub}</span></span><Icon name="next" /></button>
        ))}
      </section>
      <Photos />
      <Backup />
    </div>
  );
}

function Photos() {
  const { views, add, remove } = usePhotos();
  return (
    <section className="space-y-3">
      <h2 className="text-3xl">Zdjęcia</h2>
      <p className="text-mute">Opcjonalne, bez nich wszystko działa. Zostają w tym telefonie, a lokalizacja GPS jest usuwana.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {views.map((v) => (
          <li key={v.slot.id} className="flex items-center gap-3 rounded-lg bg-panel p-3">
            {v.url ? <img src={v.url} alt="" className="size-16 shrink-0 rounded object-cover" /> : <span className="grid size-16 shrink-0 place-items-center rounded border border-dashed border-line text-mute"><Icon name="camera" /></span>}
            <div className="min-w-0 flex-1 space-y-2"><p className="leading-snug"><span className="block font-semibold">{v.slot.title}</span><span className="text-base text-mute">{v.slot.why}</span></p>
              <div className="flex flex-wrap gap-2"><PhotoInput label={v.url ? 'Zmień' : 'Dodaj'} onFile={(f) => add(v.slot.id, f)} />{v.own && <ConfirmButton label="Usuń" confirmLabel="Tak, usuń" onConfirm={() => void remove(v.slot.id)} />}</div></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Backup() {
  const { state, dispatch } = useApp();
  const [withPhotos, setWithPhotos] = useState(false);
  const [pending, setPending] = useState<{ state: AppState; photos: StoredPhoto[]; name: string } | null>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'stop'; text: string } | null>(null);

  const save = async () => {
    try {
      const url = URL.createObjectURL(new Blob([await exportJson(state, withPhotos)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = `wolf-garaz-${now().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMsg({ tone: 'ok', text: 'Plik kopii jest w pobranych.' });
    } catch { setMsg({ tone: 'stop', text: 'Nie udało się zapisać pliku. Spróbuj bez zdjęć.' }); }
  };
  const read = async (file: File) => {
    setMsg(null);
    try { setPending({ ...parseImport(await file.text()), name: file.name }); }
    catch { setPending(null); setMsg({ tone: 'stop', text: 'To nie jest plik kopii z tej aplikacji. Nic się nie zmieniło.' }); }
  };
  const apply = async () => {
    if (!pending) return;
    try {
      for (const ph of pending.photos) await putPhoto(ph);
      dispatch({ type: 'REPLACE', state: pending.state });
      notifyPhotos(); setPending(null); setMsg({ tone: 'ok', text: 'Kopia wczytana.' });
    } catch { setMsg({ tone: 'stop', text: 'Zabrakło miejsca na zdjęcia. Dane zostały bez zmian.' }); }
  };
  return (
    <section className="space-y-3">
      <h2 className="text-3xl">Kopia danych</h2>
      <p className="text-mute">Dane są tylko w tej przeglądarce. Zapisz kopię przed zmianą telefonu.</p>
      <CheckRow checked={withPhotos} onChange={() => setWithPhotos(!withPhotos)} sub="Plik będzie dużo większy.">Dołącz moje zdjęcia</CheckRow>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" onClick={() => void save()}>Zapisz kopię</button>
        <label className="btn btn-quiet cursor-pointer focus-within:outline-3 focus-within:outline-wolf">Wczytaj kopię<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void read(f); }} /></label>
      </div>
      {pending && (
        <Note tone="warn" title={`Wczytać ${pending.name}?`}>
          <p>Zastąpi obecne pomiary, postęp i dziennik. W pliku: wpisy w dzienniku {pending.state.log.length}, zdjęcia {pending.photos.length}.</p>
          <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn btn-main" onClick={() => void apply()}>Zastąp moje dane</button><button type="button" className="btn btn-quiet" onClick={() => setPending(null)}>Zostaw bez zmian</button></div>
        </Note>
      )}
      <div aria-live="polite">{msg && <Note tone={msg.tone}><p>{msg.text}</p></Note>}</div>
    </section>
  );
}
