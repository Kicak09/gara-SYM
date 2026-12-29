# Wolf SB125Ni: Wirtualny Garaż DIY

Aplikacja na telefon, która prowadzi przez serwis jednego motocykla: żółtego SYM Wolf 125 SB125Ni z 2012 roku, bez profesjonalnego garażu. Działa bez internetu.

- **Prace:** uszczelniacze i olej w lagach, klocki przód i tył, płyn hamulcowy przód i tył
- **Trzy tryby:** Przewodnik, Egzamin z symulatorami, Przy motocyklu
- **Który to Wolf?:** makiety wersji do porównania i rozpoznanie kodu typu z dowodu
- **Torba, Pomiary, Dziennik**, notatka dla mechanika, kopia danych

> **Żaden moment dokręcania ani ilość oleju nie jest jeszcze potwierdzona.** Aplikacja oznacza je `DO ZWERYFIKOWANIA`. Zobacz [docs/SPEC_AUDIT.md](docs/SPEC_AUDIT.md).

## Uruchomienie

Wymaga Node.js 22 lub nowszego.

```bash
npm install
```

```bash
npm run dev
```

Wersja produkcyjna trafia do `dist/`:

```bash
npm run build
```

```bash
npm run preview
```

Testy:

```bash
npm test
```

## Instalacja na telefonie

Aplikacja musi być pod adresem `https://`. Wystarczy dowolny hosting plików statycznych, na który trafi zawartość `dist/`.

- **Android (Chrome):** menu ⋮, potem „Dodaj do ekranu głównego” lub „Zainstaluj aplikację”.
- **iPhone (Safari):** Udostępnij, potem „Do ekranu początkowego”.

Otwórz ją raz z internetem. Potem działa offline.

## Zdjęcia

Nie są potrzebne. Jeśli chcesz je dodać: zakładka **Motocykl**, sekcja **Zdjęcia**. Zostają w telefonie.

Repozytorium jest publiczne, więc `.gitignore` nie wpuszcza zdjęć z `sources/my-bike/`, serwisówek ani katalogów OEM.

## Dokumenty

- [Audyt danych](docs/SPEC_AUDIT.md)
- [Porównanie wersji OEM](docs/OEM_PARTS_COMPARISON.md)
- [Architektura](docs/ARCHITECTURE.md)
- [Przegląd jakości](docs/QA_REVIEW.md)
- [Opis paczki startowej](docs/KIT_README.md)
