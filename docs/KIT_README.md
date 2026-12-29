# SYM Wolf 125 / SB125Ni (2012) — Paczka startowa v2 do budowy Wirtualnego Garażu DIY

Ta zaktualizowana paczka (`v2`) jest zbudowana **stricte pod Twój konkretny egzemplarz**: żółtego **SYM Wolf 125 (`SB125Ni`, 2012)** z wymienionym kompletnym układem wydechowym, **na bazie analizy Twoich 4 zdjęć**, dla pracy **bez profesjonalnego garażu** (parking + czysty stół w domu) i pod wykonanie przez **Claude Opus 5.6 (Claude Code)**.

> **Uwaga o prawach autorskich:** W paczce **nie ma** pobranych PDF-ów serwisówek ani zrzutów katalogów OEM. W `docs/VERIFIED_SOURCE_LINKS.md` oraz plikach `DROP_FILES_HERE.md` masz gotowe, zweryfikowane linki bezpośrednie i dokładne numery stron ze spisu treści — pobranie i wrzucenie do `sources/` zajmie Ci 2–3 minuty.

---

## Co się zmieniło w paczce v2 (po Twoich zdjęciach i weryfikacji katalogów)?

1. **Dołączone 4 zdjęcia Twojego motocykla w `sources/my-bike/`:**
   - `02_bike_left_full_cropped.jpg` — czysto wykadrowany lewy bok (bez czarnych pasków ze zrzutu ekranu i bez dolnego paska miniaturek).
   - `03_bike_right_full_dusk.jpg` — prawy bok (wydech akcesoryjny, prawy przedni zacisk, widoczna tylna tarcza).
   - `03b_bike_right_rear_wide_dusk.jpg` — szersze ujęcie prawego tyłu.
   - `03c_bike_front_left_rider_day.jpg` — dzienne ujęcie przód-lewo (odsłonięte chromowane lagi bez harmonijek, brak zacisku po lewej stronie, 5-ramienne czarne felgi, nisko poprowadzona czarna rura pod silnikiem).
2. **Korekta tylnego hamulca:** W v1 zakładaliśmy bęben z tyłu. Na zdjęciu `03_bike_right_full_dusk.jpg` wyraźnie widać **nawiercaną tylną tarczę hamulcową** (potwierdzono też, że różne roczniki/rynki `SB125Ni` występowały zarówno z bębnem, jak i z tarczą). W paczce v2 pojawiły się więc **warunkowe moduły tylnego hamulca (2B klocki tył + 3B DOT 4 tył)** aktywowane po potwierdzeniu na zdjęciu dziennym!
3. **Potwierdzona strona przedniego zacisku i konstrukcja lag:** przedni zacisk jest po **prawej stronie** za prawą golenią; lagi mają **odsłonięte chromowane rury (brak gumowych harmonijek)** i czarne golenie; motocykl **nie ma stopki centralnej** (widoczna wyłącznie boczna).
4. **Uzupełnione wiarygodne linki i pułapki katalogowe:** w `docs/VERIFIED_SOURCE_LINKS.md` oraz `starter-data/specs-skeleton.json` masz dokładny spis treści serwisówki ManualsLib (231 str.), bezpośrednie linki do `bike-parts-sym.com` (`PD12A1-6`, katalog 2012, schemat `11081`) i `oemmotorparts.com`, a także **udokumentowane tropy i pułapki katalogowe** (np. błędnie przypisany przez AUTODOC uszczelniacz `Ariete ARI034` 41,7×55 mm dla Maico obok `ARI049` 35×48×8/9,5 mm!).

---

## Szybki start w 5 krokach

1. **Rozpakuj archiwum** do wybranego folderu projektu (np. `~/projects/wolf-125-sb125ni-garage`).
2. **Wrzuć PDF serwisówki** (link i dokładne strony masz w `sources/manuals/DROP_FILES_HERE.md`) do `sources/manuals/`.
3. **Wrzuć zrzuty schematów rozstrzelonych OEM** (linki w `sources/oem-diagrams/DROP_FILES_HERE.md`) do `sources/oem-diagrams/`.
4. **Dorzuć brakujące dzienne zbliżenia** z `sources/my-bike/PHOTO_SHOT_LIST.md` — szczególnie: tabliczkę znamionową (`01`), spód silnika i rury pod nim (`04`), zbliżenia lag (`05–07`), przedniego i tylnego hamulca w dzień (`08–10`, `14–15`).
5. **Uruchom Claude Code** w rozpakowanym folderze (automatycznie wczyta `CLAUDE.md`) i wklej zawartość **`PROMPT_START_OPUS.md`**.
   - Domyślna flaga `TRYB: ZATRZYMAJ_SIE_PO_ETAPIE_1` każe Opusowi najpierw przeskanować `sources/` i pokazać audyt `docs/SPEC_AUDIT.md`.
   - Jeśli chcesz od razu zobaczyć gotową aplikację (z polami `DO ZWERYFIKOWANIA` tam, gdzie brakuje pomiarów/PDF), zmień ostatnią linię na `TRYB: END_TO_END`.

---

## Zawartość paczki v2

| Ścieżka | Do czego służy |
| :--- | :--- |
| `CLAUDE.md` | Stałe reguły projektu ładowane automatycznie przez Claude Code |
| `PROMPT_START_OPUS.md` | Główny prompt startowy v2 (lagi + klocki przód + DOT 4 przód + warunkowe moduły 2B/3B dla tylnej tarczy) |
| `PROMPT_FOLLOWUP_UPDATE_SPECS.md` | Prompt aktualizujący `specs.ts` i podpinający nowe zdjęcia dzienne pod hotspoty SVG |
| `PROMPT_FOLLOWUP_ADD_MODULES.md` | Prompt do późniejszej rozbudowy (łańcuch, olej silnikowy, zimowanie i śruby wydechu) |
| `docs/MODEL_DOSSIER_SB125NI.md` | Pełna karta egzemplarza: fakty ze zdjęć, kody modeli, konflikt tarcza vs bęben i pułapki katalogowe |
| `docs/VERIFIED_SOURCE_LINKS.md` | Zweryfikowane URL-e i dokładny spis treści serwisówki (bez zmyślonych linków) |
| `starter-data/my-bike.template.json` | Profil Twojego egzemplarza uzupełniony już o fakty ze zdjęć |
| `starter-data/specs-skeleton.json` | Szkielet parametrów (`VERIFIED` / `UNVERIFIED` / `USER_MEASURED`) z listą tropów katalogowych |
| `sources/manuals/DROP_FILES_HERE.md` | Instrukcja pobrania PDF-ów + dokładne strony rozdziałów |
| `sources/oem-diagrams/DROP_FILES_HERE.md` | Lista 9 schematów OEM (w tym tylna tarcza, zacisk i pompa nożna!) |
| `sources/my-bike/` | **4 gotowe zdjęcia Twojego motocykla** + zaktualizowana lista `PHOTO_SHOT_LIST.md` |
| `sources/aftermarket-parts/DROP_FILES_HERE.md` | Miejsce na info/zdjęcia wydechu i zakupionych części |
