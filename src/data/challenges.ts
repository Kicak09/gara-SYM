import type { ModuleId } from '../types';
import { MANUAL_CHALLENGES } from './challenges-manual';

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
  {
    id: 'chain-finger', modules: ['chain', 'wash'], critical: true, title: 'Szybciej na włączonym silniku',
    situation: 'Motocykl stoi na tylnym stojaku. Czyszczenie łańcucha szmatką idzie wolno.',
    options: [
      { text: 'Odpalam silnik, wrzucam jedynkę i trzymam szmatkę', ok: false, feedback: 'Zębatka wciąga szmatkę razem z palcami. Tak ludzie tracą palce.' },
      { text: 'Kręcę kołem ręką, kluczyk mam w kieszeni', ok: true, feedback: 'Wolniej, ale bezpiecznie. Nikt nie uruchomi silnika.' },
    ],
  },
  {
    id: 'chain-tight', modules: ['chain'], title: 'Jak mocno napiąć',
    situation: 'Łańcuch wisi. Kręcisz napinaczami i zastanawiasz się, kiedy przestać.',
    options: [
      { text: 'Napinam, aż przestanie się ruszać', ok: false, feedback: 'Gdy zawieszenie się ugnie, taki łańcuch rozerwie się albo zniszczy łożyska.' },
      { text: 'Zostawiam luz z Pomiarów w najciaśniejszym miejscu', ok: true, feedback: 'Łańcuch zużywa się nierówno. Najciaśniejsze miejsce decyduje.' },
      { text: 'Mierzę raz i ustawiam', ok: false, feedback: 'Pół obrotu dalej luz może być dwa razy mniejszy.' },
    ],
  },
  {
    id: 'chain-marks', modules: ['chain'], title: 'Różne kreski',
    situation: 'Lewy znacznik na wahaczu pokazuje trzecią kreskę, prawy czwartą.',
    options: [
      { text: 'Dokręcam oś, luz się zgadza', ok: false, feedback: 'Koło stoi krzywo. Motocykl będzie ściągał, a łańcuch zje zębatkę.' },
      { text: 'Wyrównuję napinacze i mierzę luz od nowa', ok: true, feedback: 'Najpierw prosto, potem luz, na końcu oś.' },
    ],
  },
  {
    id: 'oil-window', modules: ['oil'], title: 'Okienko jest puste',
    situation: 'Motocykl stoi na stopce bocznej. W okienku po prawej nie widać oleju.',
    options: [
      { text: 'Dolewam, aż się pojawi', ok: false, feedback: 'Na stopce olej ucieka na lewą stronę. Przelejesz silnik.' },
      { text: 'Proszę kogoś, żeby trzymał motocykl pionowo, i patrzę jeszcze raz', ok: true, feedback: 'Poziom ma sens tylko na prosto stojącym motocyklu.' },
    ],
  },
  {
    id: 'oil-drain-force', modules: ['oil'], critical: true, title: 'Śruba spustowa jeszcze trochę idzie',
    situation: 'Śruba jest dociągnięta z nową podkładką. Czujesz, że pójdzie jeszcze ćwierć obrotu.',
    options: [
      { text: 'Dociągam, na pewno nie wycieknie', ok: false, feedback: 'Gwint jest w aluminium. Zerwiesz go i silnik trzeba naprawiać.' },
      { text: 'Zostawiam i po uruchomieniu sprawdzam, czy jest sucho', ok: true, feedback: 'Uszczelnia podkładka, nie siła.' },
    ],
  },
  {
    id: 'oil-car', modules: ['oil'], title: 'Olej z samochodu',
    situation: 'W garażu stoi pełna bańka oleju do samochodu o tej samej lepkości.',
    options: [
      { text: 'Lepkość się zgadza, wlewam', ok: false, feedback: 'Sprzęgło pracuje w tym oleju. Dodatki z oleju samochodowego mogą sprawić, że będzie się ślizgać.' },
      { text: 'Kupuję olej motocyklowy z oznaczeniem JASO MA', ok: true, feedback: 'To oznaczenie dla mokrych sprzęgieł.' },
    ],
  },
  {
    id: 'wash-pressure', modules: ['wash'], title: 'Myjka pod ręką',
    situation: 'Na myjni samoobsługowej lanca pod ciśnieniem zmyłaby błoto w minutę.',
    options: [
      { text: 'Celuję w piasty i główkę ramy, tam jest najgorzej', ok: false, feedback: 'Woda przejdzie za uszczelnienia i wypłucze smar z łożysk.' },
      { text: 'Biorę słaby strumień i omijam łożyska, licznik i wtyczki', ok: true, feedback: 'Błoto odmięknie od piany, nie od ciśnienia.' },
    ],
  },
  {
    id: 'wash-brakes', modules: ['wash'], critical: true, title: 'Prosto z mycia na drogę',
    situation: 'Motocykl jest czysty i jeszcze mokry. Wyjeżdżasz na ulicę.',
    options: [
      { text: 'Jadę normalnie, wiatr wysuszy', ok: false, feedback: 'Pierwsze hamowanie będzie dużo słabsze, niż pamiętasz.' },
      { text: 'Najpierw powoli i kilka lekkich hamowań przodem i tyłem', ok: true, feedback: 'Tarcze wyschną i hamulce wrócą do siły.' },
    ],
  },
  {
    id: 'battery-order', modules: ['winter'], critical: true, title: 'Która klema pierwsza',
    situation: 'Wyjmujesz akumulator na zimę. Klucz masz na klemie plus.',
    options: [
      { text: 'Odkręcam plus, kolejność nie ma znaczenia', ok: false, feedback: 'Jeśli klucz dotknie ramy, zrobisz zwarcie. Minus jest nadal połączony z całą ramą.' },
      { text: 'Przechodzę na minus i dopiero potem odkręcam plus', ok: true, feedback: 'Bez minusa klucz może dotknąć ramy i nic się nie stanie. Przy zakładaniu odwrotnie.' },
    ],
  },
  {
    id: 'winter-start', modules: ['winter'], title: 'Odpalanie co tydzień',
    situation: 'Motocykl stoi całą zimę. Myślisz, żeby co tydzień odpalić go na pięć minut.',
    options: [
      { text: 'Tak, silnik się nie zastoi', ok: false, feedback: 'W zimnym silniku i tłumiku zbiera się woda, a akumulator traci więcej, niż dostaje.' },
      { text: 'Nie ruszam go, a akumulator ładuję raz w miesiącu', ok: true, feedback: 'Spokojny postój po dobrym przygotowaniu szkodzi mniej.' },
    ],
  },
  ...MANUAL_CHALLENGES,
];
