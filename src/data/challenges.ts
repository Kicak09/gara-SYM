import type { ModuleId } from '../types';

export interface Challenge {
  id: string;
  modules: ModuleId[];
  title: string;
  situation: string;
  options: { text: string; ok: boolean; feedback: string }[];
  critical?: boolean;
}

export const CHALLENGES: Challenge[] = [
  {
    id: 'support-pipe', modules: ['forks'], critical: true, title: 'Deska pod silnikiem',
    situation: 'Podkładasz szeroką deskę na lewarku. Zanim silnik osiądzie, deska dotyka czarnej, wygiętej rury.',
    options: [
      { text: 'Podnoszę dalej, rura jest stalowa', ok: false, feedback: 'To wygląda na kolektor. Zgnieciesz go, a motocykl zsunie się z okrągłej rury.' },
      { text: 'Opuszczam i biorę wąski kloc obok rury albo stojak pod główkę ramy', ok: true, feedback: 'Tak. Rura jest najniższym punktem, więc szeroka deska zawsze trafi w nią pierwsza.' },
      { text: 'Podkładam pod rurę gąbkę', ok: false, feedback: 'Gąbka chroni lakier, nie przenosi ciężaru. Dalej stoisz na rurze.' },
    ],
  },
  {
    id: 'cap-stuck', modules: ['forks'], title: 'Korek ani drgnie',
    situation: 'Ciągniesz za klucz na górnym korku lagi. Nic. Śruby obu półek są dokręcone.',
    options: [
      { text: 'Przedłużam klucz rurą', ok: false, feedback: 'Zerwiesz gwint. Korek jest ściśnięty przez półkę.' },
      { text: 'Luzuję obie półki', ok: false, feedback: 'Laga zacznie się obracać i wysunie się w dół.' },
      { text: 'Luzuję śrubę górnej półki, dolna zostaje', ok: true, feedback: 'Górna puszcza gwint, dolna trzyma lagę.' },
    ],
  },
  {
    id: 'damper', modules: ['forks'], title: 'Śruba kręci się w kółko',
    situation: 'Lagi są na stole, sprężyny wyjęte. Dolny imbus obraca się razem z tłumikiem.',
    options: [
      { text: 'Wkładam sprężynę i korek, dociskam lagę i próbuję kluczem udarowym', ok: true, feedback: 'Sprężyna znowu trzyma tłumik, a krótki udar wyprzedza jego obrót.' },
      { text: 'Rozwiercam łeb śruby', ok: false, feedback: 'Opiłki trafią do lagi, a śrubę i tak trzeba będzie wykręcić.' },
      { text: 'Łapię tłumik szczypcami od góry', ok: false, feedback: 'Porysujesz wnętrze rury i tłumik.' },
    ],
  },
  {
    id: 'pitting', modules: ['forks'], critical: true, title: 'Wżer na chromie',
    situation: 'Paznokieć zahacza o kropkę rdzy tam, gdzie pracuje uszczelniacz. Nowe uszczelniacze leżą obok.',
    options: [
      { text: 'Szlifuję papierem i składam', ok: false, feedback: 'Zdejmiesz chrom dookoła. Wżer zostanie i przetnie wargę.' },
      { text: 'Składam, może nie będzie ciekło', ok: false, feedback: 'Będzie. Wrócisz do tej samej roboty z zaolejonymi klockami.' },
      { text: 'Czerwona flaga: rura do wymiany lub chromowania', ok: true, feedback: 'Uszczelniacz uszczelnia tylko gładką rurę.' },
    ],
  },
  {
    id: 'seal-size', modules: ['forks'], title: 'Dwa uszczelniacze do jednego modelu',
    situation: 'Sklep pokazuje dla SB125Ni dwa różne wymiary uszczelniacza lagi. Oba „pasują”.',
    options: [
      { text: 'Biorę droższy', ok: false, feedback: 'Cena nie ma związku ze średnicą. Jeden z tych wpisów jest do Maico.' },
      { text: 'Mierzę rurę suwmiarką i czytam nadruk na starym', ok: true, feedback: 'Tylko to rozstrzyga. Katalogi mieszają wersje.' },
      { text: 'Biorę ten z większą liczbą opinii', ok: false, feedback: 'Opinie dotyczą innych motocykli.' },
    ],
  },
  {
    id: 'oil-qty', modules: ['forks'], title: 'Ile oleju?',
    situation: 'Z lewej lagi zlało się wyraźnie mniej oleju niż z prawej. Nie masz serwisówki.',
    options: [
      { text: 'Wlewam tyle, ile zlało się z prawej', ok: false, feedback: 'Część starego oleju zawsze zostaje na ściankach. Zaniżysz poziom w obu.' },
      { text: 'Czekam ze złożeniem, aż potwierdzę ilość lub poziom', ok: true, feedback: 'Różnica mówi tylko tyle, że lewa ciekła.' },
      { text: 'Wlewam do pełna', ok: false, feedback: 'Bez poduszki powietrznej ciśnienie wypchnie nowy uszczelniacz.' },
    ],
  },
  {
    id: 'leak-pads', modules: ['forks', 'pads_front'], critical: true, title: 'Nowe klocki, stara laga',
    situation: 'Kurier przywiózł klocki. Prawa laga nadal zostawia tłusty pierścień.',
    options: [
      { text: 'Zakładam klocki, lagę zrobię za miesiąc', ok: false, feedback: 'Olej spłynie na zacisk i nowe klocki będą do wyrzucenia.' },
      { text: 'Najpierw laga, potem klocki', ok: true, feedback: 'Dlatego aplikacja blokuje montaż przy cieknącej ladze.' },
    ],
  },
  {
    id: 'oiled-pads', modules: ['pads_front', 'pads_rear'], critical: true, title: 'Tłuste okładziny',
    situation: 'Okładziny są grube, ale ciemne i błyszczące od oleju.',
    options: [
      { text: 'Myję zmywaczem do hamulców', ok: false, feedback: 'Okładzina jest porowata. Przy grzaniu olej wyjdzie znowu.' },
      { text: 'Wypalam palnikiem', ok: false, feedback: 'Zniszczysz spoiwo i klej. Okładzina może odpaść.' },
      { text: 'Wymieniam klocki, tarczę odtłuszczam', ok: true, feedback: 'I sprawdzasz, skąd wziął się olej.' },
    ],
  },
  {
    id: 'reservoir-overflow', modules: ['pads_front', 'pads_rear'], title: 'Płyn podchodzi do krawędzi',
    situation: 'Wciskasz tłoczki. Poziom w zbiorniczku rośnie i zaraz się przeleje.',
    options: [
      { text: 'Przerywam i odsysam nadmiar strzykawką', ok: true, feedback: 'Kropla na żółtym lakierze zostawia ślad na zawsze.' },
      { text: 'Zakręcam wieczko i cisnę dalej', ok: false, feedback: 'Płyn i tak wyjdzie, tylko pod ciśnieniem.' },
    ],
  },
  {
    id: 'wrong-pad', modules: ['pads_front', 'pads_rear'], title: 'Klocek prawie pasuje',
    situation: 'Numer zgadza się z katalogiem, ale jedno ucho nowego klocka jest dłuższe.',
    options: [
      { text: 'Szlifuję ucho', ok: false, feedback: 'Klocek musi swobodnie pracować w prowadnicach. Zwróć go.' },
      { text: 'Zwracam i zamawiam po wymiarach starego', ok: true, feedback: 'Katalogi mieszają wersje Wolfa. Stary klocek jest pewniejszy.' },
    ],
  },
  {
    id: 'first-brake', modules: ['pads_front', 'pads_rear'], critical: true, title: 'Gotowe do jazdy?',
    situation: 'Klocki założone, śruby dokręcone. Kluczyk w stacyjce.',
    options: [
      { text: 'Ruszam, hamulec sam się ułoży', ok: false, feedback: 'Pierwsze naciśnięcie nic nie da. Tłoczki są cofnięte.' },
      { text: 'Pompuję, aż opór będzie twardy, i dopiero ruszam', ok: true, feedback: 'To bramka krytyczna. Bez niej aplikacja nie zamknie modułu.' },
    ],
  },
  {
    id: 'hot-exhaust', modules: ['pads_rear', 'fluid_rear'], critical: true, title: 'Prosto po jeździe',
    situation: 'Wracasz z trasy i chcesz od razu obejrzeć tylny zacisk za tłumikiem.',
    options: [
      { text: 'Zakładam grube rękawice', ok: false, feedback: 'Zmywacz i płyn hamulcowy zapalą się od gorącego tłumika.' },
      { text: 'Czekam, aż tłumik będzie zimny w dotyku', ok: true, feedback: 'Dopiero potem zmywacz i płyn.' },
    ],
  },
  {
    id: 'drum-or-disc', modules: ['pads_rear', 'fluid_rear'], title: 'Bęben czy tarcza?',
    situation: 'Recenzja z 2011 roku mówi o bębnie. Na Twoim zdjęciu widać nawiercaną tarczę, ale o zmierzchu.',
    options: [
      { text: 'Zamawiam klocki, zdjęcie wystarczy', ok: false, feedback: 'Prawie pewne to nie potwierdzone. Zacisku i kształtu klocka nie widać.' },
      { text: 'Oglądam koło w dzień i robię zdjęcie zacisku', ok: true, feedback: 'Wtedy znasz też typ pinu i kształt klocka.' },
    ],
  },
  {
    id: 'bleeder-seized', modules: ['fluid_front', 'fluid_rear'], critical: true, title: 'Zapieczony odpowietrznik',
    situation: 'Klucz oczkowy siedzi dobrze, ale odpowietrznik nie rusza. Czujesz, że zaczyna się skręcać.',
    options: [
      { text: 'Szarpię mocniej', ok: false, feedback: 'Urwiesz go. Wtedy zacisk trzeba rozwiercać albo wymienić.' },
      { text: 'Przestaję. Penetrant, noc czekania i lekkie opukanie', ok: true, feedback: 'Skręcanie to ostatni sygnał przed urwaniem.' },
      { text: 'Łapię szczypcami', ok: false, feedback: 'Zniszczysz krawędzie i nikt go już nie odkręci kluczem.' },
    ],
  },
  {
    id: 'paint-drop', modules: ['fluid_front', 'fluid_rear', 'pads_front'], title: 'Kropla na zbiorniku',
    situation: 'Płyn hamulcowy kapnął na żółty lakier.',
    options: [
      { text: 'Ścieram suchą szmatką', ok: false, feedback: 'Rozcierasz go po większej powierzchni.' },
      { text: 'Od razu spłukuję dużą ilością wody', ok: true, feedback: 'Płyn miesza się z wodą i spływa.' },
      { text: 'Psikam zmywaczem do hamulców', ok: false, feedback: 'Zmywacz też potrafi uszkodzić lakier.' },
    ],
  },
  {
    id: 'old-bottle', modules: ['fluid_front', 'fluid_rear'], title: 'Butelka z zeszłego roku',
    situation: 'W garażu stoi otwarta butelka DOT 4, prawie pełna.',
    options: [
      { text: 'Zużywam ją, szkoda wyrzucić', ok: false, feedback: 'Płyn chłonie wilgoć i zagotuje się przy długim hamowaniu.' },
      { text: 'Kupuję nową, zamkniętą', ok: true, feedback: 'Starą oddaj w PSZOK.' },
    ],
  },
];
