# Architektura

PWA bez backendu: React, TypeScript, Vite, Tailwind CSS, three.js, `vite-plugin-pwa`. Wszystkie dane zostają w przeglądarce.

```
src/
  types.ts               typy domeny
  data/                  treść, bez logiki ekranu
    specs.ts             parametry ze statusem, tropy, resolveSpec()
    procedures/          kroki dziewięciu podstawowych prac: lagi, klocki, płyn, łańcuch, olej, mycie, zimowanie
    procedures/manual/   prace z zakładki Serwis, dział po dziale
    specs-manual.ts      wartości do tych prac
    addons.ts            dodatki: opis, dopasowanie, źródła, węzły modelu
    parts.ts             części, które można dotknąć w garażu
    variants.ts          wersje Wolfa i rozpoznanie kodu typu
    challenges.ts        pytania sprawdzające
    tools.ts             torba
    measurements.ts      pomiary i części
    fasteners.ts         71 śrub: łeb, gwint z serwisówek, jak zmierzyć, czym odkręcić
    photos.ts            punkty na schemacie i zdjęciach
  scene/                 model 3D, bez Reacta, ładowany osobno
    kit.ts               materiały i bryły
    bike.ts, bodywork.ts, mechanics.ts   motocykl
    engine.ts            silnik z wnętrzem, które widać dopiero po otwarciu
    layout.ts            położenie śrub i wspólne wymiary
    garage.ts, props.ts  otoczenie i narzędzia
    addons.ts            bryły dodatków
    script.ts            evaluate(): stan motocykla w danej chwili kroku
    steps/               jedna scena na każdy krok, `manual-*.ts` dla zakładki Serwis
    rig.ts               stan sceny -> położenie części, punkty etykiet
    stage.ts             kamera, rysowanie, etykiety, dotyk, studio() do zdjęć
    measure.ts, measure-views.ts   pokaz mierzenia śruby i ustawienia kamery
    photo.ts             wybór klatek z animacji i strzałki do PDF
  pdf/                   instrukcja obrazkowa, ładowana dopiero przy eksporcie
    writer.ts            zapis PDF bez zewnętrznej biblioteki
    guide.ts             układ stron
    fonts/               skrócone czcionki Barlow z licencją OFL
  three/stage.tsx        jedno płótno dla całej aplikacji, most do Reacta
  engine/                czyste funkcje, testowane bez przeglądarki
    rules.ts             stepGate(), kolejność prac, torba, ocena tarczy
    prepare.ts           lista narzędzi, śrub i pomiarów do pracy, stopień uzupełnienia
    state.ts             appReducer(), revalidate(), hydrate()
    addons.ts            wykluczanie się dodatków i zależności
    simulatorReducer.ts  podparcie, laga, układ hydrauliczny, smar
    storage.ts           localStorage, IndexedDB, eksport i import
    brief.ts             notatka dla mechanika
  hooks/                 stan, routing po hashu, Wake Lock, zdjęcia
  components/            schematy SVG, pola formularzy, elementy kroku
  views/                 ekrany
tests/                   Vitest
```

## Ekrany

| Adres | Co robi |
|---|---|
| `#/` | Garaż: obracanie motocykla, dotykanie części, wybór pracy |
| `#/praca/<id>` | Zanim zaczniesz: narzędzia, śruby do zmierzenia, chemia i części |
| `#/praca/<id>/podglad/<krok>` | Symulator: podgląd każdego kroku na modelu, bez blokad |
| `#/praca/<id>/pdf` | Instrukcja obrazkowa do zapisania lub wydrukowania |
| `#/zmierz/<śruba>/<id>` | Pokaz mierzenia na modelu i wpisanie rozmiaru |
| `#/praca/<id>/motocykl` | Lista do pracy przy motocyklu, z blokadami bezpieczeństwa |
| `#/praca/<id>/sprawdz` | Pytania, nieobowiązkowe |
| `#/serwis/<dział>` | Prace z serwisówek, z poziomem trudności |
| `#/dodatki` | Przymierzanie części na modelu |
| `#/ustawienia/<dział>/<id>` | Klucze, pomiary, momenty i płyny, części. Da się zawęzić do jednej pracy |
| `#/torba`, `#/motocykl` | Rzeczy do spakowania, dane motocykla |

## Zasady, których pilnuje kod

- **Wartość techniczna** trafia na ekran tylko przez `resolveSpec()`. `UNVERIFIED` zawsze niesie ostrzeżenie, a trop ma podane źródło.
- **Etykiety w scenach 3D i teksty kroków nie zawierają liczb z jednostkami.** Pilnuje tego test.
- **Rozmiar klucza** pochodzi tylko od użytkownika. Trop z gwintu jest podpisany jako trop.
- **Lista narzędzi** musi zawierać wszystko, czym animacja pracuje. Porównuje je test.
- **Krok przy motocyklu zamyka** tylko `stepGate()`. Sprawdza kolejność, punkty kontrolne, wymagane parametry, stan lag i otwarte flagi. Podgląd niczego nie blokuje i niczego nie zapisuje jako wykonane.
- **`revalidate()`** cofa zamknięte kroki, gdy ich warunek przestał być spełniony.
- **Pochodzenie podzespołu** (oryginał, zmieniany, nieznany) decyduje, czy dane z serwisówki Wolfa mogą być uznane za pewne.
- **Wersja motocykla** tylko podpowiada numery części. Nie zmienia statusu żadnej wartości.

## Model 3D

- Zbudowany w kodzie, bez plików z siatką. Metry, +x przód, +y góra, +z prawa strona.
- Krok to `Scene`. Stan na początku kroku wynika ze wszystkich wcześniejszych, więc można wejść w dowolny krok. Test sprawdza, że po każdej pracy motocykl wraca do całości.
- Rysuje tylko wtedy, gdy coś się zmienia. W spoczynku i na innych zakładkach nie rysuje nic.
- Na słabszym telefonie najpierw spada rozdzielczość, na końcu znikają cienie. Animacja trzyma czas rzeczywisty.
- Przy włączonym ograniczeniu ruchu pokazuje od razu wynik kroku.
- Bez WebGL aplikacja działa dalej ze schematami SVG.

## Instrukcja PDF

- `framesOf()` wybiera z animacji kroku najmniej klatek, na których widać każdą etykietę i każde odkręcanie. `studio()` rysuje je na jasnym tle, bez garażu.
- Kierunek strzałki bierze się z ruchu śruby w animacji (`wayOf()`), a nie z osobnego opisu. Test porównuje jedno z drugim.
- Etykiety i strzałki są w PDF rysowane jako wektory, a tekst da się zaznaczyć i wyszukać.
- Naraz powstaje jeden dokument, bo wszystkie korzystają z tego samego płótna.
- Plik nie zawiera numeru VIN ani zdjęć motocykla.

## Tylny hamulec

| `profile.rear` | Prace z tylnym hamulcem | Torba |
|---|---|---|
| `disc_visible_verify_in_daylight` | dostępne, pierwszy krok wymaga potwierdzenia | z częściami na tył |
| `disc_confirmed` | aktywne | z częściami na tył |
| `drum_confirmed` | karta informacyjna | bez części na tył |

Import rozumie też `drum` z paczki startowej.

## Zdjęcia

- Z telefonu: zmniejszane do 1600 px i zapisywane od nowa, co usuwa EXIF i GPS. Trafiają do IndexedDB.
- Z `sources/my-bike/`: dołączane tylko w buildzie na komputerze, na którym te pliki są. `.gitignore` nie wpuszcza ich do publicznego repozytorium.

## Offline i aktualizacje

Service worker zapisuje całą aplikację przy pierwszym otwarciu, razem z modelem 3D i czcionkami do PDF. Nowa wersja czeka na przycisk „Odśwież”, żeby nie przeładować ekranu w połowie pracy. Ścieżki są względne, więc paczka działa też w podkatalogu.
