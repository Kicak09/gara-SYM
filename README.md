# Wolf SB125Ni: Wirtualny Garaż DIY

Garaż 3D na telefon dla jednego motocykla: żółtego SYM Wolf 125 SB125Ni z 2012 roku. Pokazuje na modelu, jak poprawnie zrobić każdy krok, zanim weźmiesz się do pracy przy prawdziwym motocyklu. Działa bez internetu.

**Aplikacja: https://kicak09.github.io/gara-SYM/**

- **Garaż:** obracasz motocykl i dotykasz części, żeby zobaczyć, czym są
- **Naprawy:** uszczelniacze i olej w lagach, klocki przód i tył, płyn hamulcowy przód i tył
- **Pielęgnacja:** łańcuch, olej silnikowy, mycie, zimowanie
- **Serwis:** 37 dalszych napraw z serwisówek, od świecy i filtra po wnętrze silnika
- **Zanim zaczniesz:** przed każdą pracą lista niezbędnych narzędzi i pokaz na modelu, jak zmierzyć śrubę, żeby dobrać klucz
- **PDF:** każda praca jako instrukcja obrazkowa krok po kroku, z obrazkami z modelu 3D i Twoimi rozmiarami. Powstaje w telefonie, też bez internetu
- **Ustawienia:** miejsce na rozmiary kluczy, pomiary, momenty i płyny z Twojego motocykla
- **Dodatki:** 26 części do przymierzenia na modelu, z linkami do źródeł
- **Lista do pracy, Torba, Dziennik**, notatka dla mechanika, kopia danych

> **Żaden moment dokręcania ani ilość oleju nie jest jeszcze potwierdzona.** Aplikacja pokazuje liczby z pokrewnych serwisówek z etykietą `DO ZWERYFIKOWANIA` i źródłem. To samo dotyczy rozmiarów kluczy. Zobacz [docs/SPEC_AUDIT.md](docs/SPEC_AUDIT.md).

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

Otwórz w telefonie: **https://kicak09.github.io/gara-SYM/**

- **Android (Chrome):** menu ⋮, potem „Dodaj do ekranu głównego” lub „Zainstaluj aplikację”.
- **iPhone (Safari):** Udostępnij, potem „Do ekranu początkowego”.

Otwórz ją raz z internetem. Potem działa offline.

## Publikacja

Po każdej zmianie w aplikacji GitHub sam ją testuje, buduje i publikuje (`.github/workflows/pages.yml`). Jeśli w paczce znajdzie się zdjęcie lub PDF, publikacja się zatrzyma.

## Zdjęcia

Nie są potrzebne. Jeśli chcesz je dodać: zakładka **Motocykl**, sekcja **Zdjęcia**. Zostają w telefonie.

Repozytorium jest publiczne, więc `.gitignore` nie wpuszcza zdjęć z `sources/my-bike/`, serwisówek ani katalogów OEM.

## Dokumenty

- [Audyt danych](docs/SPEC_AUDIT.md)
- [Porównanie serwisówek](docs/MANUALS_COMPARISON.md)
- [Prace w zakładce Serwis](docs/SERVICE_JOBS.md)
- [Dodatki i przeróbki](docs/ADDONS_RESEARCH.md)
- [Porównanie wersji OEM](docs/OEM_PARTS_COMPARISON.md)
- [Architektura](docs/ARCHITECTURE.md)
- [Przegląd jakości](docs/QA_REVIEW.md)
- [Opis paczki startowej](docs/KIT_README.md)
