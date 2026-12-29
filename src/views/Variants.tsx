import { BikeSvg } from '../components/BikeSvg';
import { Badge, Icon, Note, PageTitle, Segmented } from '../components/ui';
import { compare, FEATURES, MY_LOOK, MY_YEAR, rankVariants, VARIANT_BY_ID, variantFromCode, type Answers, type BikeLook, type FeatureId, type Match, type Variant } from '../data/variants';
import { go, useApp } from '../hooks/app';

const MARK: Record<Match, { sign: string; cls: string; text: string }> = {
  yes: { sign: '✓', cls: 'text-ok', text: 'zgadza się' }, no: { sign: '✗', cls: 'text-stop', text: 'inaczej' }, unknown: { sign: '?', cls: 'text-warn', text: 'nie wiadomo' },
};
const LOOK_WORD: Record<string, string> = { none: 'nie ma tarczy', unknown: 'katalog nie mówi', curved_rear: 'zakrzywione z tyłu' };
const word = (id: FeatureId, value: string | undefined) => value === undefined ? 'nie wiem' : LOOK_WORD[value] ?? FEATURES.find((f) => f.id === id)?.options.find((o) => o.id === value)?.label.replace(/^./, (c) => c.toLowerCase()) ?? value;

/** Makieta „mojego” motocykla rysuje się z zaznaczonych cech, a nie na sztywno. */
function lookFrom(t: Answers): BikeLook {
  const spokes = (t.wheels ?? 'curved') as BikeLook['frontSpokes'];
  return { ...MY_LOOK, frontSpokes: spokes, rearSpokes: spokes, header: t.header === 'flat' ? 'flat' : 'v', rear: t.rear === 'drum' ? 'drum' : t.discEdge === 'wave' ? 'wave' : 'disc' };
}

export function Variants() {
  const { state, dispatch } = useApp();
  const { traits, fuelSystem, variant, oemModelCode } = state.profile;
  const fuel = fuelSystem === 'EFI' ? 'efi' : fuelSystem === 'CARBURETOR' ? 'carb' : undefined;
  const answers: Answers = { ...traits, year: String(MY_YEAR), ...(fuel ? { fuel } : {}) };
  const ranked = rankVariants(answers);
  const possible = ranked.filter((r) => !r.excluded), out = ranked.filter((r) => r.excluded);
  const byCode = variantFromCode(oemModelCode);
  const set = (id: FeatureId, v: string) => {
    if (id === 'fuel') dispatch({ type: 'PROFILE', patch: { fuelSystem: v === 'efi' ? 'EFI' : v === 'carb' ? 'CARBURETOR' : 'UNVERIFIED' } });
    else dispatch({ type: 'PROFILE', patch: { traits: { ...traits, [id]: v || undefined } } });
  };
  const pick = (id: Variant['id'] | null) => dispatch({ type: 'PROFILE', patch: { variant: id } });

  return (
    <div className="space-y-8">
      <div>
        <button type="button" onClick={() => go('motocykl')} className="-ml-2 flex min-h-12 items-center gap-1 px-2 font-semibold text-mute"><Icon name="back" /> Motocykl</button>
        <PageTitle sub="Rocznik 2012 zostawia dwie wersje. Porównaj rysunki i zmień wybór, jeśli trzeba.">Który to Wolf?</PageTitle>
      </div>

      {byCode && (
        <Note tone={byCode === variant ? 'ok' : 'warn'} title={`Kod typu wskazuje: ${VARIANT_BY_ID[byCode].name}`}>
          <p className="num text-base">{oemModelCode}</p>
          <p>Kod z dowodu jest pewniejszy niż wygląd. Dla spokoju sprawdź jeszcze zasilanie: wtrysk nie ma ssania.</p>
          {byCode !== variant && <button type="button" className="btn btn-main mt-3" onClick={() => pick(byCode)}>Wybierz tę wersję</button>}
        </Note>
      )}

      <section className="space-y-4">
        <h2 className="text-3xl">Twój egzemplarz</h2>
        <div className="overflow-hidden rounded-lg bg-panel"><BikeSvg look={lookFrom(traits)} label="Makieta Twojego motocykla, prawy bok" /></div>
        <p className="text-mute">Narysowany z Twoich zdjęć. Jeśli coś się nie zgadza, popraw, a makieta się zmieni.</p>
        {FEATURES.filter((f) => f.id !== 'discEdge' || traits.rear !== 'drum').map((f) => (
          <div key={f.id}>
            <p className="mb-1 font-semibold">{f.label}</p>
            <Segmented label={f.label} value={answers[f.id] ?? ''} onChange={(v) => set(f.id, v)} options={[...f.options, { id: '', label: 'Nie wiem' }]} />
            {f.hint && <p className="mt-1 text-base text-mute">{f.hint}</p>}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">Pasuje do rocznika 2012</h2>
        {possible.length === 0 && <Note tone="warn"><p>Żadna wersja nie pasuje do tych odpowiedzi. Sprawdź zasilanie jeszcze raz.</p></Note>}
        <div className="grid gap-5 lg:grid-cols-2">
          {possible.map((r) => <Card key={r.variant.id} v={r.variant} answers={answers} chosen={variant === r.variant.id} onPick={() => pick(variant === r.variant.id ? null : r.variant.id)} />)}
        </div>
        <p className="text-mute">Zakrzywionych felg z Twoich zdjęć katalog nie pokazuje przy żadnej wersji z 2012 roku, więc mogły zostać zmienione. Hamulec i wydech też ktoś mógł przełożyć, więc same nie rozstrzygają. Zasilanie i kod typu trudno zmienić. Wybór podpowiada numery części, ale niczego nie potwierdza.</p>
      </section>

      <details className="rounded-lg border border-line">
        <summary className="flex min-h-14 items-center px-4 font-semibold">Odrzucone wersje ({out.length})</summary>
        <div className="grid gap-5 p-4 pt-0 lg:grid-cols-2">
          {out.map((r) => <Card key={r.variant.id} v={r.variant} answers={answers} chosen={variant === r.variant.id} onPick={() => pick(variant === r.variant.id ? null : r.variant.id)} />)}
        </div>
      </details>
    </div>
  );
}

function Card({ v, answers, chosen, onPick }: { v: Variant; answers: Answers; chosen: boolean; onPick: () => void }) {
  const rows: FeatureId[] = ['year', ...FEATURES.map((f) => f.id)];
  return (
    <article className={`overflow-hidden rounded-lg bg-panel ${chosen ? 'ring-3 ring-wolf' : ''}`}>
      <BikeSvg look={v.look} label={`Makieta: ${v.name}, prawy bok`} />
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2"><h3 className="text-2xl">{v.name}</h3>{chosen && <Badge tone="ok">Twój wybór</Badge>}</div>
        <p>{v.summary}</p>
        <table className="w-full text-base">
          <thead className="sr-only"><tr><th>Cecha</th><th>Ta wersja</th><th>Zgodność z Twoim</th></tr></thead>
          <tbody>
            {rows.filter((id) => !(id === 'discEdge' && v.features.discEdge === 'none')).map((id) => {
              const m = MARK[compare(v, answers, id)];
              return (
                <tr key={id} className="border-t border-line">
                  <th scope="row" className="py-1.5 pr-2 text-left font-normal text-mute">{id === 'year' ? 'Rocznik' : FEATURES.find((f) => f.id === id)!.label}</th>
                  <td className="py-1.5 pr-2">{id === 'year' ? <span className="num">{v.features.year}</span> : word(id, v.features[id])}</td>
                  <td className={`num w-8 text-right text-xl ${m.cls}`}><span aria-hidden="true">{m.sign}</span><span className="sr-only">{m.text}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button type="button" className={`btn w-full ${chosen ? 'btn-quiet' : 'btn-main'}`} aria-pressed={chosen} onClick={onPick}>{chosen ? 'Cofnij wybór' : 'To mój Wolf'}</button>
      </div>
    </article>
  );
}
