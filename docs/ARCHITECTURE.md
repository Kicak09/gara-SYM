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
    measurements.ts      pomiary, rozmiary kluczy, części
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
    stage.ts             kamera, rysowanie, etykiety, dotyk
  three/stage.tsx        jedno płótno dla całej aplikacji, most do Reacta
  engine/                czyste funkcje, testowane bez przeglądarki
    rules.ts             stepGate(), kolejność prac, torba, ocena tarczy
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
| `#/praca/<id>` | Symulator: podgląd każdego kroku na modelu, bez blokad |
| `#/praca/<id>/motocykl` | Lista do pracy przy motocyklu, z blokadami bezpieczeństwa |
| `#/praca/<id>/sprawdz` | Pytania, nieobowiązkowe |
| `#/serwis/<dział>` | Prace z serwisówek, z poziomem trudności |
| `#/dodatki` | Przymierzanie części na modelu |
| `#/torba`, `#/pomiary`, `#/motocykl` | Rzeczy do spakowania, wartości, dane motocykla |

## Zasady, których pilnuje kod

- **Wartość techniczna** trafia na ekran tylko przez `resolveSpec()`. `UNVERIFIED` zawsze niesie ostrzeżenie, a trop ma podane źródło.
- **Etykiety w scenach 3D i teksty kroków nie zawierają liczb z jednostkami.** Pilnuje tego test.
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

Service worker zapisuje całą aplikację przy pierwszym otwarciu, razem z modelem 3D. Nowa wersja czeka na przycisk „Odśwież”, żeby nie przeładować ekranu w połowie pracy. Ścieżki są względne, więc paczka działa też w podkatalogu.
