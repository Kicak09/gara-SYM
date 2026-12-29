# CLAUDE.md — SYM Wolf 125 / SB125Ni (2012) Wirtualny Garaż DIY (v2)

## Tożsamość projektu
Aplikacja webowa **PWA działająca w 100% offline** (po polsku, z angielskimi nazwami części z serwisówek w nawiasach), zbudowana **stricte pod jeden konkretny motocykl**:
- Model: **SYM Wolf 125 (`SB125Ni`), rocznik 2012, kolor żółty**
- Fakty **potwierdzone na zdjęciach** w `sources/my-bike/`:
  - **Przedni hamulec:** tarcza nawiercana + zacisk po **prawej stronie** motocykla (za prawą golenią).
  - **Tylny hamulec:** na zdjęciu `03_bike_right_full_dusk.jpg` wyraźnie prześwituje **nawiercana tarcza hamulcowa** (wymaga dziennego zbliżenia w celu potwierdzenia zacisku, klocków i zbiorniczka tylnej pompy nożnej — NIE zakładać w ciemno bębna!).
  - **Przednie lagi:** odsłonięte chromowane rury nośne (brak gumowych harmonijek), czarne golenie, żółty błotnik zachodzący dość wysoko na boki rur.
  - **Koła i kokpit:** czarne 5-ramienne felgi o zakrzywionych ramionach; okrągły analogowy obrotomierz + mały ekran LCD; czarny zbiorniczek płynu hamulcowego przy prawej manetce.
  - **Stopka:** widoczna stopka boczna, **brak stopki centralnej** (trzeba uwzględnić podparcie przodu bez warsztatowego podnośnika).
  - **Modyfikacja:** krótki czarny **kompletny układ wydechowy** z karbonową końcówką (rura łącząca biegnie pod uchwytem prawego podnóżka kierowcy). Na zdjęciu przód-lewo widać też nisko poprowadzoną czarną rurę pod silnikiem — przed podłożeniem lewarka należy potwierdzić w dzień, co jest ramą, a co kolektorem.
  - **Oznaczenia:** `SYM` na zbiorniku (z czarno-żółtą naklejką `Muc-Off`), `Wolf` na czarnym panelu bocznym, oznaczenie modelowe `SB125Ni` na żółtej tylnej owiewce. Kod modelu/homologacji (`PD12A1-6` vs `PU12E1-6` vs `PA12B` vs `SBN L4` vs `PU12EA-EU`) wymaga potwierdzenia z tabliczki znamionowej!
- Kontekst pracy: **brak profesjonalnego garażu** (parking/podwórko + czysty zabezpieczony stół w domu).

## Żelazne reguły danych (ZERO halucynacji)
1. Każda wartość techniczna (Nm, ml, mm, lepkość SAE/W, grubość minimalna tarczy/klocków, wymiary uszczelniaczy, rozmiary kluczy i imbusów, numery OEM) MUSI mieć jawny status:
   - `VERIFIED` — potwierdzona wprost w `./sources/` z obowiązkowym polem `sourceRef` (plik + strona/sekcja/nr rysunku),
   - `USER_MEASURED` — wpisana i potwierdzona ręcznie przez użytkownika na swoim egzemplarzu (np. suwmiarka, nadruk na starym uszczelniaczu, napis na tarczy),
   - `UNVERIFIED` — brak pewnego potwierdzenia albo rozbieżność między wersjami/katalogami.
2. **Nigdy nie wstawiaj „prawdopodobnych” wartości z pamięci jako pewnych.** Gdy brakuje potwierdzenia lub wersja się nie zgadza → `value: null` (lub wyraźnie opisany trop w `knownLeads`), `status: "UNVERIFIED"`, w UI bursztynowa etykieta `DO ZWERYFIKOWANIA` z edytorem inline.
3. **Udokumentowane pułapki katalogowe `Wolf 125 / SB125Ni`:**
   - Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej (nie automatycznie `PD12A1-6` / `SB125Ni`!).
   - Katalogi uszczelniaczy lag są sprzeczne: `Ariete ARI049` (35×48×8/9,5 mm) vs OEM `91255-B9A-000` / `91255-BAA-000` (`PD12A1-6`) vs `51403-BBA-000` (36×48×11 mm, `SBN L4`) vs **ewidentnie błędny wpis AUTODOC `ARI034` (41,7×55 mm — do Maico!)**. Wymiar = `UNVERIFIED` do pomiaru suwmiarką lub odczytu ze starego uszczelniacza!
   - Katalogi klocków również mieszają wersje (`TRW MCB800` / `EBC SFA427` / `Brembo 07040` / `Ferodo FDB2226EF` / `EBC FA179` dla przodu oraz `Brembo 07GR5209` / `TRW MCB760` dla tyłu) — **każdy numer z internetu to wyłącznie trop do weryfikacji kształtu i wymiarów ze zdjętym klockiem**.
   - **Tylny hamulec:** część wczesnych recenzji `SB125Ni` (np. UK 2011) opisuje bęben, nowsze/inne wersje oraz zdjęcie tego egzemplarza wskazują na **tarczę**. Nie blokuj użytkownika w jednym założeniu bez potwierdzenia w `brakesLayout.rear`.
4. **Bezpieczeństwo przy wymienionym wydechu:** w Etapie A (podpieranie przodu pod lagami) **zakaz opierania lewarka/deski na rurze kolektora wydechu** — wymagaj potwierdzenia bezpiecznego punktu ramy/silnika na podstawie zdjęcia dziennego od spodu.

## Stack i standard jakości
- React + TypeScript + Vite + Tailwind CSS + `vite-plugin-pwa` (100% offline, brak backendu, manifest i ikony iOS/Android/desktop, `viewport-fit=cover`, `safe-area-inset`).
- Persistence: `localStorage` / `IndexedDB` z eksportem i importem pliku JSON.
- **Design system:** ciemny motyw warsztatowy (matowy antracyt/grafit, wysoki kontrast czytelny w słońcu), **ciepły żółty akcent** inspirowany żółtym `SB125Ni`, sans-serif + monospace `tabular-nums`. Statusy: zielony = OK / `USER_MEASURED`, bursztynowy = ostrożność / `UNVERIFIED`, czerwony = STOP / `RED FLAG`.
- **Mobile-first:** min. 44–48 px strefy dotyku pod rękawiczkę, brak hover-only interakcji.
- Własne schematy SVG (plus opcjonalne tło ze zdjęć z `sources/my-bike/` z przełącznikiem `Schemat / Moje zdjęcie` i ostrzeżeniem przy zdjęciach wieczornych).
- **Weryfikacja:** uruchom `vitest`, `tsc --noEmit` oraz `npm run build`. Aktualizuj `docs/SPEC_AUDIT.md` i `docs/QA_REVIEW.md`.
