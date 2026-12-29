# Follow-up Prompt: Aktualizacja danych po zdjęciach dziennych, pomiarach i PDF-ach

Dorzuciłem brakujące pliki do `./sources/` (np. PDF serwisówki do `manuals/`, schematy OEM do `oem-diagrams/`, dzienne zbliżenia z `PHOTO_SHOT_LIST.md` do `my-bike/` oraz/lub dane wydechu i zakupionych części do `aftermarket-parts/`).

1. Przeanalizuj wszystkie nowo dodane pliki, zdjęcia i zaktualizowane pola w `starter-data/my-bike.template.json`.
2. Zaktualizuj `src/data/specs.ts` i `docs/SPEC_AUDIT.md`:
   - Zmień na `USER_MEASURED` wyłącznie parametry potwierdzone moimi pomiarami/zdjęciami (suwmiarka, nadruk na uszczelniaczu, `MIN. TH.`, `DOT 4`, potwierdzenie tylnej tarczy/zacisku, kod z tabliczki).
   - Zmień na `VERIFIED` wyłącznie parametry potwierdzone wprost w dokumentacji pasującej do **mojego kodu modelu z tabliczki znamionowej**.
   - Pozostaw `UNVERIFIED` przy wszystkim, co nadal jest niepewne lub sprzeczne (zwłaszcza różnice `PA12B` vs `PD12A1-6` vs `PU12E1-6` vs `SBN L4`).
3. Jeśli dodałem dzienne zdjęcia z `PHOTO_SHOT_LIST.md`, podmień wieczorne tła (`03` / `03b`) na dzienne w widokach **„Schemat SVG ↔ Mój motocykl”** i ustaw precyzyjne hotspoty (zwłaszcza dla: prawego przedniego zacisku, tylnego zacisku/tarczy i tylnego zbiorniczka, śrub półek/korków oraz zielonych punktów podparcia przodu z czerwoną strefą zakazu na wydechu).
4. Potwierdź ostateczny stan `brakesLayout.rear` (tarcza vs bęben) i zaktualizuj dynamiczną `Torbę narzędziową` oraz listę zakupów.
5. Uruchom `vitest`, `tsc --noEmit` oraz `npm run build` i podsumuj w 5 punktach, co się zmieniło.
