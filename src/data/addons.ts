import type { V3 } from '../scene/kit';

export type AddonFit = 'stock' | 'model' | 'universal' | 'sister';
export type AddonGroup = 'wiatr' | 'bagaz' | 'kierownica' | 'tyl' | 'ochrona' | 'wyglad';
export interface AddonLink { label: string; url: string }
export interface AddonView { t: V3; az: number; el: number; d: number }
export interface Addon {
  id: string; group: AddonGroup; name: string; en: string; fit: AddonFit;
  /** Co daje, jednym zdaniem. */
  gives: string;
  /** Co wiadomo od właścicieli i sprzedawców. */
  known: string;
  /** Co sprawdzić przed zakupem albo po montażu. */
  check: string[];
  law?: string; price?: string; links: AddonLink[];
  /** Węzły modelu 3D: włączane i chowane na czas przymiarki. */
  on: string[]; off?: string[];
  /** Dodatki z tym samym miejscem wykluczają się. */
  slot?: string; needs?: string; view: AddonView;
}
export interface HiddenMod { name: string; en: string; text: string; links: AddonLink[] }

export const GROUP_LABEL: Record<AddonGroup, string> = { wiatr: 'Osłona od wiatru', bagaz: 'Bagaż', kierownica: 'Kierownica i lusterka', tyl: 'Tył', ochrona: 'Ochrona i postój', wyglad: 'Wydech, koła, wygląd' };
export const FIT_LABEL: Record<AddonFit, string> = {
  stock: 'Część fabryczna Wolfa', model: 'Sprzedawane do tego modelu', universal: 'Uniwersalne, do przymiarki', sister: 'Od siostrzanego modelu T1/T2',
};
export const FIT_HINT: Record<AddonFit, string> = {
  stock: 'Pasuje do fabrycznego Wolfa. Twój był przerabiany, więc porównaj mocowania przed zakupem.',
  model: 'Sprzedawca podaje Wolfa SB125. Zapytaj go o kod z tabliczki i o rocznik, zanim zapłacisz.',
  universal: 'Nie znalazłem wersji zrobionej do tego modelu. Zmierz miejsce montażu i porównaj z opisem części.',
  sister: 'Pasowało właścicielom tajwańskiego T1/T2, który ma podobną ramę. Dopasowanie do SB125Ni jest niepewne.',
};

const L = {
  louis: { label: 'Louis: katalog części do Wolf SB125Ni', url: 'https://www.louis.eu/en/bike-database/sym-wolf-sb125ni/wolf-sb125/2932' },
  gtsScreen: { label: 'Forum sym-gts.fr: szyby i kufry do Wolfa', url: 'https://www.sym-gts.fr/forum/viewtopic.php?t=16501' },
  gtsMods: { label: 'Forum sym-gts.fr: przeróbki Wolfa', url: 'https://www.sym-gts.fr/forum/viewtopic.php?t=16638' },
  t2list: { label: 'Mobile01: lista przeróbek właściciela T2', url: 'https://www.mobile01.com/topicdetail.php?f=660&t=5460002' },
  t2forum: { label: 'Mobile01: rozmowa o częściach do T2', url: 'https://www.mobile01.com/topicdetail.php?f=660&t=3279630' },
  jorsindo: { label: 'Jorsindo: przeróbki T1 i T2', url: 'https://forum.jorsindo.com/thread-2413557-1-1.html' },
  shadRack: { label: 'Motobuykers: stelaż Shad S0WL12ST', url: 'https://www.motobuykers.es/producto/kit-sym-wolf-sb-125i-250i/' },
  sh33: { label: 'SportsBikeShop: kufer Shad SH33', url: 'https://www.sportsbikeshop.co.uk/motorcycle_parts/content_prod/392921' },
  sh33t2: { label: 'Mobile01: kufer SH33 na T2', url: 'https://www.mobile01.com/topicdetail.php?f=266&t=2784876' },
  plate: { label: 'Kwartalnik Policyjny: kontrola motocykla', url: 'https://kwartalnik.csp.edu.pl/kp/archiwum-1/2024/kwart/6025,Kontrola-stanu-technicznego-motocykla-w-warunkach-drogowych.html' },
  emark: { label: 'MotoOiler: homologacja akcesoriów', url: 'https://motooiler.pl/homologacja-akcesoriow-wydech-lusterka-kierunkowskazy-i-tablica/' },
  ledRelay: { label: '125er-forum.de: kierunkowskazy LED w SYM', url: 'https://www.125er-forum.de/threads/7742014-sym-husky-blinker-auf-led-umruesten' },
  mirror: { label: 'Racing Planet: lusterko do Wolf SB125Ni', url: 'https://www.racing-planet.com/mirror-left-e-marked-for-sym-jet-4r-50-sportx-wolf-sb125ni-p-285031-1.html' },
  stockPipe: { label: '50Factory: używany wydech Wolf 125 2011–2017', url: 'https://www.50factory.com/pieces-50-a-boite-occasion/102227-pot-d-echappement-sym-wolf-125-sb-2011-2017.html' },
  kit: { label: 'Pieces-SYM: zestaw napędowy SB125Ni', url: 'https://www.pieces-sym.com/sym-moto/moto_125/2020/WOLF_SB125NI_PU12EA_EU_L8_M0/CHAINE-KIT/367/6/0/862' },
};
const PRICE = 'Cena z oferty w sklepie, sprawdzona w grudniu 2026.';

export const ADDONS: Addon[] = [
  { id: 'screen-short', group: 'wiatr', slot: 'screen', name: 'Krótka szyba przyciemniana', en: 'short windscreen', fit: 'model', gives: 'Odciąża klatkę piersiową, a motocykl dalej wygląda jak naked.',
    known: 'Louis wymienia do SB125Ni szyby MRA, między innymi Roadshield i Vario. Na francuskim forum szyba to dodatek najłatwiejszy do kupienia.', check: ['Po montażu skręć kierownicę do końca w obie strony. Szyba nie może ruszać linek ani przewodu hamulca.', 'Szukaj na szybie znaku homologacji E.'],
    links: [L.louis, L.gtsScreen], on: ['x:screenShort'], view: { t: [0.35, 0.95, 0], az: 48, el: 10, d: 2.0 } },
  { id: 'screen-tall-clear', group: 'wiatr', slot: 'screen', name: 'Wysoka szyba przezroczysta', en: 'touring windscreen, clear', fit: 'model', gives: 'Najwięcej spokoju na dłuższej trasie, kosztem wyglądu.',
    known: 'Jest szyba opisana wprost do Wolfa SB 125 2011–2020: akryl, około 50 cm.', check: ['Wysoka szyba łapie boczny wiatr. Pierwszą jazdę zrób spokojnie i blisko domu.', 'Górna krawędź powinna być poniżej linii wzroku.'],
    links: [{ label: 'Equipment4Motorcycle: szyba przezroczysta', url: 'https://equipment4motorcycle.com/products/sym-wolf-sb-125-250-windscreen-51-cm-color-clear' }, L.louis], on: ['x:screenTallClear'], view: { t: [0.35, 0.98, 0], az: 40, el: 8, d: 2.5 } },
  { id: 'screen-tall-smoke', group: 'wiatr', slot: 'screen', name: 'Wysoka szyba przyciemniana', en: 'touring windscreen, smoke', fit: 'model', gives: 'Ta sama osłona, ale ciemna szyba lepiej pasuje do czarnych części.',
    known: 'Ten sam produkt co wersja przezroczysta, w kolorze dymnym.', check: ['Przez ciemną szybę po zmroku widać gorzej. Górna krawędź musi być poniżej linii wzroku.'],
    links: [{ label: 'Equipment4Motorcycle: szyba dymna', url: 'https://equipment4motorcycle.com/products/sym-wolf-sb-125-250-windscreen-51-cm-smoke' }, L.louis], on: ['x:screenTallSmoke'], view: { t: [0.35, 0.98, 0], az: 40, el: 8, d: 2.5 } },

  { id: 'rack', group: 'bagaz', slot: 'rack', name: 'Stelaż pod kufer Shad', en: 'top box rack', fit: 'model', gives: 'Baza pod kufer, który wypina się jednym ruchem.',
    known: 'Shad ma stelaż S0WL12ST opisany do Wolfa SB125i 2012–2017.', check: ['Instrukcja SB125Ni podaje dla tylnego uchwytu obciążenie poniżej 5 kg. Kufer i bagaż liczą się razem.', 'Sprawdź, czy śruby wchodzą w fabryczne otwory przy uchwycie pasażera.'], price: `Około 103–114 €. ${PRICE}`,
    links: [L.shadRack], on: ['x:rack'], view: { t: [-0.65, 0.9, 0], az: -35, el: 20, d: 1.9 } },
  { id: 'topbox', group: 'bagaz', slot: 'bag', needs: 'rack', name: 'Kufer Shad SH33', en: 'top box, 33 l', fit: 'sister', gives: 'Mieści jeden kask integralny i zamyka się na klucz.',
    known: 'Właściciele T2 jeżdżą z tym kufrem. Ma około 43 × 31 × 42 cm. Francuzi piszą, że Wolfa z kufrem widuje się rzadko.', check: ['Producent kufra podaje do 3 kg ładunku. To mało, więc ciężkie rzeczy zostaw w plecaku.', 'Pasażer straci część miejsca. Usiądźcie razem na postoju i sprawdź to przed zakupem.'],
    links: [L.sh33, L.sh33t2], on: ['x:topbox'], view: { t: [-0.6, 0.95, 0], az: -40, el: 14, d: 2.6 } },
  { id: 'carrier', group: 'bagaz', slot: 'rack', name: 'Fabryczny bagażnik', en: 'rear carrier, OEM 81300-B9A-000', fit: 'stock', gives: 'Prosty bagażnik na torbę albo siatkę, bez dużego kufra.',
    known: 'Na aukcjach trafia się nowy bagażnik SYM o numerze 81300-B9A-000. Numer jest tropem, nie potwierdzeniem.', check: ['Porównaj zdjęcie z aukcji ze swoim tyłem. Liczy się rozstaw śrub i kształt uchwytu.', 'Obciążenie tylnego uchwytu: poniżej 5 kg według instrukcji.'], price: `29,99 £ za sztukę na eBay. ${PRICE}`,
    links: [{ label: 'eBay: części SYM', url: 'https://www.ebay.co.uk/b/bn_7030262652' }], on: ['x:carrier'], view: { t: [-0.65, 0.9, 0], az: -35, el: 24, d: 1.8 } },
  { id: 'tailbag', group: 'bagaz', slot: 'bag', name: 'Torba na siedzenie pasażera', en: 'tail bag', fit: 'universal', gives: 'Bagaż na weekend bez wiercenia i bez stelaża.',
    known: 'Trzyma się na paskach wokół siedzenia i uchwytu. To najtańszy sposób na bagaż.', check: ['Końce pasków schowaj. Luźny pasek może wkręcić się w łańcuch albo koło.', 'Torba nie może zasłaniać tylnej lampy ani tablicy.'],
    links: [], on: ['x:tailbag'], view: { t: [-0.55, 0.9, 0], az: -30, el: 16, d: 2.0 } },

  { id: 'mirrors-sport', group: 'kierownica', slot: 'mirrors', name: 'Węższe lusterka na dłuższych ramionach', en: 'mirrors, longer stems', fit: 'universal', gives: 'Odsuwają szkło od barków, więc widać drogę, a nie rękawy.',
    known: 'Właściciele T2 wymieniali fabryczne lusterka, bo widzieli w nich głównie własne ramiona. Sklepy podają gwint M10.', check: ['Zmierz gwint i kierunek skrętu w starym lusterku. Inne może zniszczyć gwint w uchwycie.', 'Szukaj znaku E na szkle albo obudowie.'],
    links: [L.mirror, L.sh33t2, L.emark], on: ['x:mirrorsSport'], off: ['mirrors'], view: { t: [0.35, 1.08, 0], az: 58, el: 12, d: 1.7 } },
  { id: 'mirrors-bar-end', group: 'kierownica', slot: 'mirrors', name: 'Lusterka w końcach kierownicy', en: 'bar-end mirrors', fit: 'universal', gives: 'Czysty przód bez wysokich lusterek.',
    known: 'Popularne w nakedach. Nie znalazłem relacji właściciela SB125Ni.', check: ['Zmierz średnicę wewnętrzną rury kierownicy.', 'Motocykl robi się szerszy. Uważaj w korku i w garażu.', 'Szukaj znaku E.'],
    links: [L.emark], on: ['x:mirrorsBarEnd'], off: ['mirrors', 'barEndR', 'barEndL'], view: { t: [0.3, 1.05, 0], az: 52, el: 16, d: 1.8 } },
  { id: 'bar-weights', group: 'kierownica', slot: 'ends', name: 'Cięższe końcówki kierownicy', en: 'bar-end weights', fit: 'sister', gives: 'Mniej drgań w dłoniach przy wyższych obrotach.',
    known: 'Właściciele T2 zakładają cięższe końcówki od T1 i piszą o dużej różnicy. Lakier na nich szybko się ściera.', check: ['Po montażu przekręć i puść gaz. Manetka musi sama wrócić, końcówka nie może jej blokować.'],
    links: [L.t2forum], on: ['x:barWeights'], off: ['barEndR', 'barEndL'], view: { t: [0.24, 1.04, 0.3], az: 25, el: 14, d: 0.9 } },
  { id: 'levers', group: 'kierownica', name: 'Krótkie regulowane klamki', en: 'adjustable levers', fit: 'universal', gives: 'Ustawiasz odległość klamki do swojej dłoni.',
    known: 'Kształt mocowania klamki bywa różny nawet w jednym modelu.', check: ['Porównaj starą i nową klamkę: otwór na śrubę i miejsce, które naciska pompę.', 'Klamka hamulca musi mieć mały luz. Bez luzu hamulec może trzymać cały czas.'],
    links: [L.t2list], on: ['x:levers'], off: ['leverF', 'clutch'], view: { t: [0.3, 1.03, 0.25], az: 42, el: 26, d: 0.95 } },
  { id: 'phone', group: 'kierownica', name: 'Uchwyt na telefon', en: 'phone mount', fit: 'universal', gives: 'Nawigacja w zasięgu wzroku.',
    known: 'Drgania małego silnika potrafią uszkodzić stabilizację aparatu w telefonie. Szukaj uchwytu z tłumikiem drgań.', check: ['Telefon nie może zasłaniać kontrolek ani dotykać zbiornika przy pełnym skręcie.'],
    links: [], on: ['x:phone'], view: { t: [0.33, 1.02, 0], az: -78, el: 36, d: 1.1 } },

  { id: 'tail-short', group: 'tyl', name: 'Krótki tył z tablicą pod lampą', en: 'tail tidy', fit: 'universal', gives: 'Znika długi plastik za kołem, tył robi się lżejszy.',
    known: 'Francuski właściciel Wolfa chciał podnieść tablicę i kierunkowskazy. Gotowego zestawu do tego modelu nie znalazłem, więc zwykle to uchwyt uniwersalny i trochę pracy.', check: ['Potrzebne są światło tablicy i odblask.', 'Dobij zawieszenie i sprawdź, czy koło nie sięga tablicy.', 'Bez długiego błotnika woda z koła leci na plecy.'],
    law: 'Tablica z tyłu, prostopadle do osi motocykla, odchylona od pionu o 15–30°, dolna krawędź co najmniej 0,20 m, górna najwyżej 1,50 m nad ziemią.', links: [L.gtsMods, L.plate], on: ['x:tailShort'], off: ['plateHolder', 'x:ledRear'], view: { t: [-0.8, 0.8, 0], az: -50, el: 12, d: 1.6 } },
  { id: 'led-winkers', group: 'tyl', name: 'Małe kierunkowskazy LED', en: 'LED indicators', fit: 'universal', gives: 'Mniejsze i jaśniejsze niż fabryczne.',
    known: 'Właściciele SYM-ów piszą, że po zmianie na LED kierunkowskazy często migają za szybko. Pomaga przerywacz do LED albo rezystory.', check: ['Kup przerywacz do LED o tej samej liczbie styków co stary.', 'Szukaj znaku E na kloszu.'],
    links: [L.ledRelay, L.emark], on: ['x:ledFront', 'x:ledRear'], off: ['winkFront', 'winkRear'], view: { t: [0.35, 0.9, 0], az: 56, el: 8, d: 1.6 } },
  { id: 'hugger', group: 'tyl', name: 'Błotnik przy tylnym kole', en: 'rear hugger', fit: 'universal', gives: 'Chroni amortyzator i silnik przed błotem.',
    known: 'Na francuskim forum pada jako rzecz do poszukania. Nie znalazłem wersji zrobionej do tego modelu.', check: ['Zostaw zapas na ruch łańcucha i na przesunięcie koła przy napinaniu.', 'Obróć koło ręką o pełny obrót. Nic nie może ocierać.'],
    links: [L.gtsMods], on: ['x:hugger'], view: { t: [-0.6, 0.5, 0], az: -35, el: 18, d: 1.9 } },
  { id: 'shock', group: 'tyl', name: 'Inny amortyzator tylny', en: 'rear shock', fit: 'sister', gives: 'Lepsza kontrola tyłu, a kolorowa sprężyna widać z boku.',
    known: 'Częsta przeróbka w T2.', check: ['Porównaj długość między śrubami, szerokość tulei i twardość sprężyny. Inna długość zmienia prowadzenie.', 'Do wymiany trzeba odciążyć tył. Bez pewnej podpory zostaw to warsztatowi.'],
    links: [L.t2list, L.jorsindo], on: ['x:shock'], off: ['shock'], view: { t: [-0.22, 0.52, 0], az: 24, el: 8, d: 1.1 } },

  { id: 'bellypan', group: 'ochrona', name: 'Dolna osłona silnika', en: 'lower cowl', fit: 'stock', gives: 'Zamyka dół motocykla i osłania silnik od kamieni.',
    known: 'Rysunek w instrukcji SB125Ni (strona 3) pokazuje tę osłonę, a na Twoich zdjęciach jej nie widać. Szukaj wśród części używanych.', check: ['Twój wydech biegnie nisko pod silnikiem. Osłona może go dotykać i się stopić, więc zmierz odstęp.', 'Osłona utrudnia dojście do korka spustowego oleju.'],
    links: [], on: ['x:bellypan'], view: { t: [0.1, 0.35, 0], az: 28, el: 6, d: 1.9 } },
  { id: 'crash', group: 'ochrona', name: 'Ochrona przy wywrotce', en: 'crash protectors', fit: 'sister', gives: 'Przy przewróceniu na postoju ratuje silnik, klamkę i zbiornik.',
    known: 'Właściciel T2 zapłacił za komplet około 4000 TWD. Do SB125Ni gotowego zestawu nie znalazłem.', check: ['Mocowanie musi iść w śrubę ramy, nie w pokrywę silnika.', 'Śruby silnika dokręca się momentem z serwisówki, a tego momentu nie mamy potwierdzonego.'],
    links: [L.t2list], on: ['x:crash'], view: { t: [0.2, 0.5, 0], az: 48, el: 10, d: 1.7 } },
  { id: 'tankpad', group: 'ochrona', name: 'Naklejki na zbiornik i pod kolana', en: 'tank pad, knee grips', fit: 'universal', gives: 'Chronią lakier przed suwakiem kurtki i dają oparcie kolanom.',
    known: 'Najprostszy dodatek z całej listy: klei się w kilka minut.', check: ['Umyj i odtłuść lakier. Klej w temperaturze pokojowej, nie na zimnym zbiorniku.', 'Przymierz na sucho z taśmą malarską.'],
    links: [], on: ['x:tankpad'], view: { t: [0.0, 0.87, 0], az: -38, el: 34, d: 1.3 } },
  { id: 'stand-pad', group: 'ochrona', name: 'Podkładka pod stopkę', en: 'side stand pad', fit: 'model', gives: 'Stopka nie zapada się w trawę, żwir ani gorący asfalt.',
    known: 'Louis wymienia podkładkę pod stopkę przy tym modelu. Przydaje się, gdy pracujesz na podwórku.', check: ['Nakładka na stałe skraca prześwit w lewym zakręcie. Luźną zabierz przed ruszeniem.'],
    links: [L.louis], on: ['x:standPad'], view: { t: [-0.06, 0.15, -0.2], az: 160, el: 16, d: 0.9 } },
  { id: 'centre-stand', group: 'ochrona', name: 'Stopka centralna', en: 'centre stand', fit: 'sister', gives: 'Tylne koło w górze bez stojaka. Łańcuch, olej i zimowanie robią się dużo prostsze.',
    known: 'Na Tajwanie ktoś założył do T2 stopkę od T1. Fabryczny Wolf SB125Ni jej nie ma.', check: ['Rama musi mieć otwory lub uszy na oś stopki. Bez nich potrzebne jest spawanie, a tego nie rób samemu.', 'Twój wydech biegnie tam, gdzie składa się stopka. Zmierz miejsce przed zakupem.'],
    links: [L.jorsindo, { label: 'Jorsindo: stopka centralna', url: 'https://forum.jorsindo.com/thread-2503895-1-1.html' }], on: ['x:centreStand'], view: { t: [-0.3, 0.3, 0], az: 165, el: 6, d: 1.4 } },

  { id: 'exhaust-stock', group: 'wyglad', name: 'Fabryczny tłumik', en: 'stock silencer', fit: 'stock', gives: 'Porównanie: tak Wolf wyglądał przed Twoim krótkim tłumikiem.',
    known: 'Wydech to najczęstszy temat na forach. Francuzi piszą, że gotowych tłumików do tego modelu nie było, więc zakładano przerabiane. Właściciel T2 po zmianie na większy stracił siłę na niskich obrotach i sprzedał wydech.', check: ['Używany oryginał: rozstaw otworów 55 mm, rura łącząca 39 mm na zewnątrz, według opisu aukcji.', 'Po każdej zmianie sprawdź szczelność łączenia i odstęp od przewodu tylnego hamulca.'],
    law: 'Tłumik na drogę publiczną powinien mieć wybity znak homologacji E. Sprawdź, czy Twój go ma, bo na przeglądzie mogą o to zapytać.', price: `Używany około 176 €. ${PRICE}`, links: [L.stockPipe, L.t2list, L.emark], on: ['x:exhaustStock'], off: ['muffler'], view: { t: [-0.45, 0.45, 0], az: -18, el: 8, d: 2.2 } },
  { id: 'rim-yellow', group: 'wyglad', slot: 'rims', name: 'Żółte paski na felgach', en: 'rim tape, yellow', fit: 'universal', gives: 'Czarne felgi nawiązują do żółtego nadwozia.',
    known: 'Na forum właściciele dodają kolorowe akcenty na felgach i owiewkach.', check: ['Szerokość paska i rozmiar koła: 17 cali.', 'Umyj felgę i zdejmij smar z łańcucha, inaczej pasek odejdzie po pierwszym myciu.'],
    links: [L.gtsMods], on: ['x:rimYellowF', 'x:rimYellowR'], view: { t: [0, 0.5, 0], az: 24, el: 6, d: 2.8 } },
  { id: 'rim-red', group: 'wyglad', slot: 'rims', name: 'Czerwone paski na felgach', en: 'rim tape, red', fit: 'universal', gives: 'Mocniejszy kontrast. Ten sam pomysł w drugim kolorze.',
    known: 'Czerwone akcenty podpowiadano na francuskim forum.', check: ['Szerokość paska i rozmiar koła: 17 cali.'],
    links: [L.gtsMods], on: ['x:rimRedF', 'x:rimRedR'], view: { t: [0, 0.5, 0], az: 24, el: 6, d: 2.8 } },
  { id: 'tyre-140', group: 'wyglad', name: 'Szersza opona z tyłu, 140/70-17', en: 'rear tyre 140/70-17', fit: 'sister', gives: 'Tył wygląda masywniej. Różnica to około centymetra.',
    known: 'Taki rozmiar ma tabela w serwisówce większego SB 250 Ni. Instrukcja SB125Ni podaje 130/70-17.', check: ['Odczytaj rozmiar z boku swojej opony. Może już być zmieniony.', 'Sprawdź odstęp od łańcucha i wahacza oraz dozwoloną szerokość felgi u producenta opony.', 'Licznik i lekkość prowadzenia zmienią się odrobinę.'],
    law: 'To nie jest rozmiar z instrukcji Twojego modelu. Przed zakupem zapytaj diagnostę na stacji kontroli.', links: [L.gtsMods], on: ['x:tyre140'], off: ['tyreR'], view: { t: [-0.6, 0.4, 0], az: -72, el: 8, d: 1.7 } },
  { id: 'seat-mesh', group: 'wyglad', name: 'Siatka na kanapę', en: 'mesh seat cover', fit: 'model', gives: 'Przewiew w upale i mniej śliska kanapa.',
    known: 'Louis wymienia nakładkę z siatki przy tym modelu.', check: ['Przymocuj ją tak, żeby nie przesuwała się przy hamowaniu.', 'Zdejmij do mycia i na deszcz, bo trzyma wodę.'],
    links: [L.louis], on: ['x:seatMesh'], view: { t: [-0.3, 0.8, 0], az: -20, el: 32, d: 1.5 } },
];
export const ADDON_BY_ID: Record<string, Addon> = Object.fromEntries(ADDONS.map((a) => [a.id, a]));

/** Przeróbki, których na motocyklu nie widać. */
export const HIDDEN_MODS: HiddenMod[] = [
  { name: 'Zębatka przednia 16 zamiast 15', en: 'front sprocket 16T', text: 'Najczęściej polecana zmiana na francuskim forum. Obroty spadają o 500–800 na minutę, a prędkość maksymalna nie rośnie. Przyspiesza trochę wolniej. Fabryczny zestaw w katalogach to 15 i 41 zębów, łańcuch 428 o 126 ogniwach. Policz zęby u siebie, bo mógł już być zmieniony.', links: [{ label: 'Forum sym-gts.fr: zębatka 16', url: 'https://www.sym-gts.fr/forum/viewtopic.php?t=16638&start=50' }, L.kit] },
  { name: 'Sety podnóżków', en: 'rearsets', text: 'Właściciel T2 zapłacił około 6000 TWD. Do SB125Ni nie znalazłem kompletu, a przy takiej zmianie przenosi się też pompę tylnego hamulca. To praca dla warsztatu.', links: [L.t2list] },
  { name: 'Tarcza przednia 300 mm', en: 'front disc 300 mm', text: 'Pojawia się w T2 razem z innym uchwytem zacisku. Twoja fabryczna tarcza według instrukcji ma 260 mm. Zmiana dotyczy hamulca, więc bez warsztatu odradzam.', links: [L.t2list] },
  { name: 'Sprężyny przedniego zawieszenia', en: 'fork springs', text: 'Twardsze sprężyny ograniczają nurkowanie przy hamowaniu. Najlepszy moment to wymiana uszczelniaczy, bo lagi i tak są rozebrane.', links: [L.t2list] },
  { name: 'Filtr o większym przepływie', en: 'high-flow air filter', text: 'Właściciele T2 go zakładają. W silniku z wtryskiem sam filtr daje niewiele, a tani może przepuszczać kurz.', links: [L.jorsindo] },
  { name: 'Moduł „power chip”', en: 'tuning chip', text: 'Sprzedawca obiecuje 15% mocy więcej. Nie znalazłem niezależnego pomiaru. Motocykl na prawo jazdy A1 lub B nie może mieć więcej niż 11 kW.', links: [{ label: 'Magnum Tuning: opis sprzedawcy', url: 'https://www.magnumtuning.com/en/detail/dyno-boost-motorcycle-performance-chip/sym/wolf-sb125ni' }] },
];
