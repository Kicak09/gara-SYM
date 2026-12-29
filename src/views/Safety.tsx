import { go } from '../hooks/app';
import { Icon, Note, PageTitle } from '../components/ui';

const WASTE = [
  ['Olej z lag', 'Szczelna, podpisana butelka. Nie mieszaj z płynem hamulcowym.'],
  ['Płyn hamulcowy', 'Osobna, podpisana butelka. Stary i z odpowietrzania nie wraca do zbiorniczka.'],
  ['Zaolejone szmaty i rękawice', 'Zamknięty worek lub pojemnik, z dala od ciepła i ognia.'],
  ['Stare klocki i uszczelniacze', 'Zachowaj do końca pracy jako wzór do porównania, potem oddaj razem z resztą.'],
] as const;

export function Safety() {
  return (
    <div className="space-y-8">
      <div><button type="button" onClick={() => go('motocykl')} className="-ml-2 flex min-h-12 items-center gap-1 px-2 font-semibold text-mute"><Icon name="back" /> Motocykl</button>
        <PageTitle>Bezpieczeństwo i odpady</PageTitle></div>
      <Note tone="stop" title="Nigdy">
        <ul className="list-disc space-y-1 pl-5">
          <li>Nie podpieraj motocykla na rurze wydechu.</li>
          <li>Nie wkładaj rąk ani głowy pod motocykl, który stoi na samym lewarku.</li>
          <li>Nie naciskaj klamki ani pedału, gdy zacisk jest zdjęty z tarczy.</li>
          <li>Nie jedź, dopóki klamka i pedał nie stawiają twardego oporu.</li>
        </ul>
      </Note>
      <section><h2 className="mb-3 text-2xl">Gdy coś się wyleje</h2>
        <dl className="space-y-3">
          <div><dt className="font-semibold">Płyn hamulcowy na lakierze</dt><dd>Od razu spłucz dużą ilością czystej wody. Nie rozcieraj na sucho.</dd></div>
          <div><dt className="font-semibold">Płyn hamulcowy w oku lub na skórze</dt><dd>Płucz wodą. Przy oku płucz długo i skontaktuj się z lekarzem.</dd></div>
          <div><dt className="font-semibold">Olej na tarczy</dt><dd>Zmywacz do hamulców i czyste czyściwo. Zaolejone klocki wymień, mycie nie pomaga.</dd></div>
          <div><dt className="font-semibold">Olej na ziemi</dt><dd>Zasyp piaskiem lub sorbentem, zbierz do worka. Nie spłukuj do studzienki.</dd></div>
        </dl>
      </section>
      <section><h2 className="mb-3 text-2xl">Co z odpadami</h2>
        <dl className="space-y-3">{WASTE.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd>{d}</dd></div>)}</dl>
        <p className="mt-4">Wszystko oddaj w PSZOK, czyli gminnym punkcie zbiórki odpadów. Sprawdź wcześniej godziny i czy przyjmuje oleje.</p>
      </section>
    </div>
  );
}
