# Architektura

PWA bez backendu: React, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`. Wszystkie dane zostają w przeglądarce.

```
src/
  types.ts               typy domeny
  data/                  treść, bez logiki ekranu
    specs.ts             parametry ze statusem, resolveSpec()
    variants.ts          wersje Wolfa, cechy, rozpoznanie kodu typu
    procedures/          kroki modułów 1, 2, 2B, 3, 3B
    challenges.ts        sytuacje do egzaminu
    tools.ts             torba
    measurements.ts      pomiary, rozmiary kluczy, części
    photos.ts            punkty na schemacie i zdjęciach
  engine/                czyste funkcje, testowane bez przeglądarki
    rules.ts             stepGate(), kolejność prac, torba, ocena tarczy
    state.ts             appReducer(), revalidate(), hydrate()
    simulatorReducer.ts  podparcie, laga, układ hydrauliczny, smar
    storage.ts           localStorage, IndexedDB, eksport i import
    brief.ts             notatka dla mechanika
  hooks/                 stan, routing po hashu, Wake Lock, zdjęcia
  components/            schematy SVG, symulatory, pola formularzy
  views/                 ekrany
tests/                   Vitest
```

## Zasady, których pilnuje kod

- **Wartość techniczna** trafia na ekran tylko przez `resolveSpec()`. `UNVERIFIED` zawsze niesie ostrzeżenie.
- **Krok zamyka** tylko `stepGate()`. Sprawdza kolejność, punkty kontrolne, wymagane parametry, stan lag i otwarte flagi.
- **`revalidate()`** cofa zamknięte kroki, gdy ich warunek przestał być spełniony: usunięta wartość, nowy przeciek, import pliku.
- **Pochodzenie podzespołu** (oryginał, zmieniany, nieznany) decyduje, czy dane z serwisówki Wolfa mogą być uznane za pewne.
- **Wersja motocykla** tylko podpowiada numery części. Nie zmienia statusu żadnej wartości.

## Tylny hamulec

| `profile.rear` | Moduły 2B i 3B | Torba |
|---|---|---|
| `disc_visible_verify_in_daylight` | dostępne, pierwszy krok wymaga potwierdzenia | z częściami na tył |
| `disc_confirmed` | aktywne | z częściami na tył |
| `drum_confirmed` | karta informacyjna | bez części na tył |

Import rozumie też `drum` z paczki startowej.

## Zdjęcia

- Z telefonu: zmniejszane do 1600 px i zapisywane od nowa, co usuwa EXIF i GPS. Trafiają do IndexedDB.
- Z `sources/my-bike/`: dołączane tylko w buildzie na komputerze, na którym te pliki są. `.gitignore` nie wpuszcza ich do publicznego repozytorium.
- Bez zdjęć aplikacja używa schematu.

## Offline i aktualizacje

Service worker zapisuje całą aplikację przy pierwszym otwarciu. Nowa wersja czeka na przycisk „Odśwież”, żeby nie przeładować ekranu w połowie pracy. Ścieżki są względne, więc paczka działa też w podkatalogu.
