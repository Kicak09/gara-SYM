import type { ModuleDef, Step } from '../../types';

const ppe = (id: string, where: string): Step => ({
  id, title: 'Osłoń lakier i siebie', critical: true,
  body: [`Przykryj folią i ręcznikiem ${where}.`, 'Płyn hamulcowy bardzo szybko niszczy lakier i plastik.', 'Kropla na lakierze: od razu spłucz dużą ilością czystej wody. Nie wycieraj na sucho.'],
  confirm: ['Lakier i plastiki są przykryte', 'Butelka z wodą stoi pod ręką', 'Mam rękawice i okulary'],
});

const fluid: Pick<Step, 'title' | 'body' | 'specs' | 'needsSpec'> = {
  title: 'Sprawdź klasę płynu na wieczku',
  body: ['Przeczytaj napis na wieczku zbiorniczka i kup dokładnie tę klasę.', 'Tylko nowa, fabrycznie zamknięta butelka. Otwarta chłonie wilgoć z powietrza.', 'DOT 5 to płyn silikonowy. Nie miesza się z DOT 4.'],
  specs: ['brake_fluid_type'], needsSpec: [['brake_fluid_type']],
};

export const fluidFront: ModuleDef = {
  id: 'fluid_front', kind: 'repair', code: '3', order: 4,
  title: 'Płyn hamulcowy przód',
  short: 'Płyn przód',
  intro: 'Prawa klamka, przewód, prawy zacisk. Jedna osoba wystarczy, jeśli pilnujesz kolejności.',
  steps: [
    { ...ppe('ff-ppe', 'żółty zbiornik, lampę, błotnik i owiewki'), visual: { kind: 'bike', focus: ['frontMaster', 'tank', 'fender'] } },
    { ...fluid, id: 'ff-type', photoSlots: ['10'], visual: { kind: 'bike', focus: ['frontMaster'] } },
    {
      id: 'ff-level', title: 'Wypoziomuj zbiorniczek i otwórz wieczko', requires: ['ff-ppe'],
      body: ['Skręć kierownicę, aż zbiorniczek stanie poziomo.', 'Wkręty wieczka łatwo zniszczyć. Dobierz wkrętak, stuknij lekko i dopiero kręć.', 'Zdejmij wieczko i membranę. Obejrzyj kolor płynu.'],
      tools: ['masterCylinderCoverScrewsType'],
      redFlags: [{ id: 'front-cap-stripped', label: 'Wkręt wieczka jest zniszczony', action: 'Nie wierć nad otwartym układem. Dobierz większy grot i stuknij go w łeb, potem kleszcze zaciskowe za krawędź łba.' }],
      visual: { kind: 'bike', focus: ['frontMaster'] },
    },
    {
      id: 'ff-bleeder',
      measure: ['bleederTipMm'], title: 'Przygotuj odpowietrznik', requires: ['ff-ppe'],
      body: ['Zdejmij kapturek i oczyść odpowietrznik na prawym zacisku.', 'Najpierw załóż klucz oczkowy 6-kątny, dopiero potem wężyk.', 'Koniec wężyka zanurz w słoiczku z odrobiną świeżego płynu.', 'Sprawdź, czy odpowietrznik rusza, i od razu go zamknij.'],
      tools: ['frontBleederValveHexMm'], photoSlots: ['08'],
      redFlags: [{ id: 'front-bleeder-stuck', label: 'Odpowietrznik nie rusza albo obrabia się', action: 'Przestań. Penetrant, noc czekania i lekkie opukanie. Nadal stoi? Zostaw go, bo urwany oznacza nowy zacisk.' }],
      visual: { kind: 'caliper', focus: ['bleeder'] },
    },
    {
      id: 'ff-suck', title: 'Wymień płyn w zbiorniczku', requires: ['ff-level', 'ff-type'],
      body: ['Odessij stary płyn strzykawką, ale nie odsłaniaj otworu na dnie.', 'Wytrzyj osad i dolej świeżego płynu do górnego znaku.'],
      why: 'Nie przepychasz wtedy starego płynu przez cały układ.',
      visual: { kind: 'hydraulic', axis: 'front' },
    },
    {
      id: 'ff-bleed', title: 'Przepompuj układ', widget: 'bleedMethod', requires: ['ff-suck', 'ff-bleeder'],
      body: [],
      warn: [{ level: 'stop', text: 'Nie puszczaj klamki przy otwartym odpowietrzniku. Układ zassie powietrze.' }],
      visual: { kind: 'hydraulic', axis: 'front' },
    },
    {
      id: 'ff-watch', title: 'Pilnuj poziomu przez cały czas', requires: ['ff-suck'],
      body: ['Po każdych kilku cyklach dolej płynu. Poziom nigdy nie spada poniżej dolnego znaku.', 'Pusty zbiorniczek zapowietrza pompę i zaczynasz od nowa.'],
      confirm: ['Zbiorniczek ani razu nie był pusty'],
      visual: { kind: 'hydraulic', axis: 'front' },
    },
    {
      id: 'ff-close', title: 'Zamknij układ', requires: ['ff-bleed', 'ff-watch'],
      body: ['Płyn w wężyku jest jasny i bez pęcherzyków? Zakręć odpowietrznik z wyczuciem.', 'Zdejmij wężyk, załóż kapturek. Uzupełnij płyn, załóż membranę i wieczko.', 'Spłucz wodą okolice zacisku i zbiorniczka.'],
      specs: ['torque_front_bleeder'],
      confirm: ['Płyn wychodzi jasny, bez pęcherzyków', 'Odpowietrznik jest zakręcony, kapturek założony', 'Wieczko zbiorniczka jest zakręcone'],
      visual: { kind: 'caliper', focus: ['bleeder'] },
    },
    {
      id: 'ff-final', title: 'Próba ciśnieniowa', critical: true, requires: ['ff-close'],
      body: ['Podpompuj klamkę, potem ściskaj ją mocno przez minutę.', 'Pierwszy test w ruchu rób przy prędkości spaceru.'],
      confirm: ['Klamka jest twarda i nie opada powoli', 'Odpowietrznik i przewód są suche', 'Światło stopu zapala się od klamki'],
      redFlags: [{ id: 'front-lever-sinks', label: 'Klamka jest miękka lub powoli opada', action: 'Nie jedź. Odpowietrz ponownie, a jeśli wraca, pompa lub zacisk do sprawdzenia.' }],
      visual: { kind: 'hydraulic', axis: 'front' },
    },
    {
      id: 'ff-waste', title: 'Oddaj stary płyn', requires: ['ff-close'],
      body: ['Zlej stary płyn do szczelnej, podpisanej butelki i oddaj w PSZOK.', 'Nigdy do kanalizacji ani do oleju silnikowego.'],
    },
  ],
};

export const fluidRear: ModuleDef = {
  id: 'fluid_rear', kind: 'repair', code: '3B', order: 5,
  title: 'Płyn hamulcowy tył',
  short: 'Płyn tył',
  intro: 'Dźwignia nożna, tylny zbiorniczek, tylny zacisk. Osobny układ od przodu.',
  steps: [
    { id: 'fr-confirm', title: 'Potwierdź tylny hamulec tarczowy', widget: 'rearBrake', body: ['Ten moduł ma sens tylko przy tarczy. Bęben nie ma płynu.'], photoSlots: ['14', '15'], visual: { kind: 'bike', focus: ['rearDisc', 'rearMaster'] } },
    { id: 'fr-cool', title: 'Poczekaj, aż wydech ostygnie', critical: true, body: ['Odpowietrznik tylnego zacisku jest tuż przy tłumiku.', 'Płyn hamulcowy na gorącym tłumiku może się zapalić.'], confirm: ['Tłumik i rura są zimne w dotyku'], visual: { kind: 'bike', focus: ['exhaust', 'rearDisc'] } },
    { ...ppe('fr-ppe', 'żółtą owiewkę tylną, boczny panel i tylne koło'), visual: { kind: 'bike', focus: ['rearMaster', 'tail'] } },
    { ...fluid, id: 'fr-type', photoSlots: ['15'], visual: { kind: 'bike', focus: ['rearMaster'] } },
    {
      id: 'fr-level', title: 'Odsłoń i otwórz tylny zbiorniczek', requires: ['fr-ppe'],
      body: ['Zdejmij panel lub osłonę, jeśli zasłania zbiorniczek.', 'Motocykl ustaw pionowo, z kimś do przytrzymania albo na pewnej podporze.', 'Otwórz wieczko i odessij stary płyn, nie odsłaniając dna. Dolej świeżego.'],
      visual: { kind: 'bike', focus: ['rearMaster'] },
    },
    {
      id: 'fr-bleeder',
      measure: ['bleederTipMm'], title: 'Przygotuj odpowietrznik', requires: ['fr-ppe', 'fr-cool'],
      body: ['Odpowietrznik musi być najwyższym punktem zacisku. Jeśli nie jest, zdejmij zacisk i obróć go, z klinem między klockami.', 'Klucz oczkowy 6-kątny, potem wężyk zanurzony w płynie.'],
      tools: ['rearBleederValveHexMm'],
      redFlags: [{ id: 'rear-bleeder-stuck', label: 'Odpowietrznik nie rusza albo obrabia się', action: 'Przestań. Penetrant, noc czekania i lekkie opukanie. Nadal stoi? Zostaw go, bo urwany oznacza nowy zacisk.' }],
      visual: { kind: 'caliper', focus: ['bleeder'] },
    },
    {
      id: 'fr-bleed', title: 'Przepompuj układ dźwignią nożną', widget: 'bleedMethod', requires: ['fr-level', 'fr-bleeder', 'fr-type'],
      body: [],
      warn: [{ level: 'stop', text: 'Nie puszczaj dźwigni przy otwartym odpowietrzniku. Tylny zbiorniczek jest mały, zaglądaj do niego częściej.' }],
      visual: { kind: 'hydraulic', axis: 'rear' },
    },
    {
      id: 'fr-close', title: 'Zamknij układ', requires: ['fr-bleed'],
      body: ['Zakręć odpowietrznik z wyczuciem, załóż kapturek.', 'Uzupełnij płyn, załóż membranę i wieczko. Spłucz okolicę wodą.'],
      specs: ['torque_rear_bleeder'],
      confirm: ['Płyn wychodzi jasny, bez pęcherzyków', 'Odpowietrznik jest zakręcony, kapturek założony', 'Zbiorniczek ani razu nie był pusty'],
      visual: { kind: 'caliper', focus: ['bleeder'] },
    },
    {
      id: 'fr-final', title: 'Próba ciśnieniowa', critical: true, requires: ['fr-close'],
      body: ['Podpompuj dźwignię, potem trzymaj ją mocno wciśniętą przez minutę.'],
      confirm: ['Dźwignia jest twarda i nie opada powoli', 'Odpowietrznik i przewód są suche', 'Światło stopu zapala się od dźwigni'],
      redFlags: [{ id: 'rear-pedal-sinks', label: 'Dźwignia jest miękka lub powoli opada', action: 'Nie jedź. Odpowietrz ponownie, a jeśli wraca, pompa lub zacisk do sprawdzenia.' }],
      visual: { kind: 'hydraulic', axis: 'rear' },
    },
    { id: 'fr-waste', title: 'Oddaj stary płyn', requires: ['fr-close'], body: ['Szczelna, podpisana butelka i PSZOK. Nigdy do kanalizacji.'] },
  ],
};
