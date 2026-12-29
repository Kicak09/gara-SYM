# MISJA I ROLA
Wcielasz się w rolę głównego architekta aplikacji webowych (PWA), projektanta UX/UI narzędzi technicznych oraz skrupulatnego inżyniera dokumentacji serwisowej.

Zbuduj kompletną, działającą offline aplikację webową (PWA) po polsku: **„Wolf SB125Ni — Wirtualny Garaż DIY”**, zaprojektowaną **stricte pod mój konkretny egzemplarz**: **żółty SYM Wolf 125 (`SB125Ni`), rocznik 2012, z wymienionym kompletnym układem wydechowym, bez stopki centralnej, z przednim zaciskiem po prawej stronie i tarczą hamulcową widoczną również z tyłu**, dla osoby **bez profesjonalnego garażu** (parking + czysty stół w domu).

Najpierw przeczytaj:
1. `CLAUDE.md`
2. `docs/MODEL_DOSSIER_SB125NI.md`
3. `docs/VERIFIED_SOURCE_LINKS.md`
4. `starter-data/my-bike.template.json`
5. `starter-data/specs-skeleton.json`

---

# ŹRÓDŁA W `./sources/` I ZASADA ZERO HALUCYNACJI

Przeskanuj wszystkie podfoldery `./sources/`:
- `./sources/manuals/` (instrukcje PDF, jeśli użytkownik już je wrzucił),
- `./sources/oem-diagrams/` (schematy rozstrzelone OEM),
- `./sources/my-bike/` (**4 zdjęcia mojego motocykla są już w folderze** + ewentualnie nowe dzienne zbliżenia),
- `./sources/aftermarket-parts/` (wydech i zakupione części).

**Twarde reguły wiarygodności:**
1. **Pułapki modeli:** Nie zakładaj, że dane z 231-stronicowej serwisówki ManualsLib pasują automatycznie do `PD12A1-6` (`Wolf 125 EFI`) ani do `PU12E1-6` / `PU12EA-EU` / `SBN L4`. Przy każdej wartości oznacz `modelApplicability`.
2. **Statusy w `src/data/specs.ts`:** Każda wartość techniczna ma status `VERIFIED` (z wymaganym `sourceRef`: plik + strona/sekcja/nr rysunku), `USER_MEASURED` albo `UNVERIFIED` (`value: null` lub opis tropu w `knownLeads`, nigdy nie udawaj pewności!).
3. **Integracja zdjęć z `sources/my-bike/`:** Wykorzystaj załączone zdjęcia motocykla (zwłaszcza `02_bike_left_full_cropped.jpg`, `03_bike_right_full_dusk.jpg`, `03c_bike_front_left_rider_day.jpg`) jako realne odniesienie sylwetki oraz opcjonalne tło z przełącznikiem **„Schemat SVG ↔ Mój motocykl”** (dla ujęć wieczornych `03` / `03b` pokaż subtelną etykietę „zdjęcie wieczorne — dodaj dzienne do precyzyjnych hotspotów”). Uwzględnij lokalny upload kolejnych zdjęć w aplikacji (`IndexedDB` / obiekt lokalny), żeby użytkownik mógł podmienić zdjęcia bezpośrednio z telefonu.
4. **Orientacja zgodna z moim motocyklem:**
   - Przedni zacisk hamulcowy jest po **prawej stronie** za prawą golenią (nie po lewej!).
   - Lagi mają **odsłonięte chromowane rury** (brak harmonijek) i czarne golenie.
   - Motocykl **nie ma stopki centralnej** (wyłącznie boczna).
   - Tylny hamulec: na zdjęciu `03_bike_right_full_dusk.jpg` prześwituje **tarcza**, więc aplikacja **nie może** zakładać bębna na sztywno — musi uwzględniać warunkowe moduły **2B (klocki tył)** i **3B (DOT 4 tył)** aktywne po potwierdzeniu w profilu (`rear: "disc_confirmed"` / `"disc_visible_verify_in_daylight"`).
5. **Dwujęzyczna terminologia:** UI w 100% po polsku, w nawiasie angielski odpowiednik z instrukcji (np. *pierścień przeciwpyłowy (dust seal)*, *śruba zaciskowa półki (pinch bolt)*, *poduszka powietrzna (air gap)*, *odpowietrznik (bleeder valve)*, *pompa tylnego hamulca nożnego (rear/foot master cylinder)*).

---

# ZAKRES MERYTORYCZNY MVP (ŚCISŁA KOLEJNOŚĆ PRAC)

Aplikacja wymusza logikę kolejności: **Lagi → Klocki przód (i opcjonalnie tył) → Płyn DOT 4 i odpowietrzanie (przód + opcjonalnie tył)**. Przy aktywnej fladze cieknącej lagi próba przejścia do zakładania nowych klocków z przodu wyświetla krytyczne ostrzeżenie o ryzyku zaolejenia okładzin.

## Moduł 1: Uszczelniacze i olej w przednich lagach (2 etapy „Bez garażu”, brak stopki centralnej!)
- **Etap A (parking / zewnątrz):**
  - Zabezpieczenie tylnego koła (klin/bieg) i stabilne podparcie przodu bez profesjonalnego podnośnika i **bez stopki centralnej** (lewarek + szeroka deska pod silnikiem/ramą). **Krytyczna bramka dla mojego egzemplarza:** sprawdź przebieg rur pod silnikiem (nisko idąca czarna rura widoczna na zdjęciu `03c_bike_front_left_rider_day.jpg` + kolektor akcesoryjnego wydechu z prawej) — **NIGDY nie opieraj lewarka na rurze wydechu!** Slot na dzienne zdjęcie od spodu (`04`).
  - Poluzowanie górnej śruby zaciskowej półki (`pinch bolt`) **przed** poluzowaniem górnego korka lagi (dolna półka trzyma lagę jak imadło).
  - Poluzowanie dolnej śruby imbusowej tłumika jeszcze gdy sprężyna dociska wnętrze (+ scenariusz awaryjny: jeśli kręci się w kółko z tłumikiem → nie szarpać, zabrać same dwie zdjęte lagi do warsztatu/wulkanizacji na krótki strzał kluczem pneumatycznym).
  - Demontaż przedniego koła, **obowiązkowe podwiązanie prawego zacisku** (sznurek/trytytka — nigdy na przewodzie hamulcowym!), demontaż wysokiego żółtego błotnika i wysunięcie obu lag.
- **Etap B (czysty stół w domu):**
  - Przygotowanie czystego stanowiska (cerata/karton, brak kurzu), zlewanie i pomiar ilości starego oleju w obu lagach (kontrola krzyżowa).
  - Inspekcja odsłoniętego chromu rury nośnej (test wżerów i rys — **Czerwona Flaga**!).
  - Odczytanie wymiaru wytłoczonego na starym uszczelniaczu + pomiar rury suwmiarką → wpis do `Kartki pomiarów` (`USER_MEASURED`).
  - Sekwencja rozkładania/składania zgodnie ze schematem OEM z `sources/oem-diagrams/` (typowo: pierścień przeciwpyłowy → pierścień zabezpieczający/drutowy → uszczelniacz olejowy → podkładki/tulejki — dokładnie zweryfikować wg OEM).
  - Zabezpieczenie ostrego rowka pod pierścień cienką folią zwilżoną olejem do lag; poprawny kierunek uszczelniacza (napisy / sprężynka we właściwą stronę); równomierne osadzanie **starym uszczelniaczem jako przekładką + rurą PVC**.
  - Zalanie olejem, spokojne odpowietrzenie przez pompowanie rurą i pomiar poduszki powietrznej (`air gap`) albo pojemności (wg zweryfikowanego `specs.ts`).
- **Etap C (montaż na parkingu):** wsunięcie lag na równą wysokość względem górnej półki, właściwa kolejność dokręcania śrub półek, błotnika, osi koła i prawego zacisku + kontrola skoku zawieszenia i centrowania koła przed jazdą.
- **Interaktywna wizualizacja:** ostry, responsywny **przekrój / widok rozstrzelony (exploded view) lagi** w SVG z animowanymi warstwami, poziomem oleju / `air gap`, symulacją błędów (brak folii ochronnej, odwrotny montaż uszczelniacza, brak luzowania `pinch bolt` przed korkiem).

## Moduł 2: Klocki hamulcowe przód (prawy zacisk!)
- Kontrola tarczy (rysy, rant, `MIN. TH.` — `UNVERIFIED/VERIFIED`) i kontrola zaolejenia starych okładzin (wymiana, nie mycie!).
- Procedura: gruby karton pod koło, poluzowanie pinu/śrub prawego zacisku, **cofnięcie tłoczków z użyciem starych klocków jako podkładki** (bez rysowania tłoczków metalem!), kontrola poziomu płynu w zbiorniczku przy prawej kierownicy podczas cofania tłoczków (żeby nie przelał się na lakier!), czyszczenie tłoczków zmywaczem do hamulców i miękką szczoteczką, smar ceramiczny/miedziany **wyłącznie** na prowadnice/tył płytki nośnej (pułapka w Egzaminie: kliknięcie tarczy lub okładziny = błąd krytyczny!), porównanie kształtu starych i nowych klocków przed montażem (ochrona przed błędem katalogowym!).
- **Bramka końcowa krytyczna:** wielokrotne podpompowanie prawej klamki do twardego oporu *przed pierwszą jazdą*.
- Interaktywny schemat prawego zacisku SVG (tłoczki, blaszki, pin, strefy dozwolonego smarowania vs zakazane).

## Moduł 2B (WARUNKOWY — aktywny dopóki tył nie zostanie oznaczony jako bęben): Klocki hamulcowe tył (tarcza)
- Na starcie oznaczony badge'em: **`TARCZA WIDOCZNA NA ZDJĘCIU — potwierdź w dzień`**.
- Pokrywa specyfikę tylnego zacisku (dostęp przez okolice akcesoryjnego tłumika — **ostygły wydech!**), inspekcję tarczy, cofanie tłoczka z użyciem starego klocka, kontrolę poziomu płynu w tylnym zbiorniczku (żeby nie przelał się na plastik/ramę), porównanie kształtu klocka przed montażem (tropy katalogowe `Brembo 07GR5209` / `TRW MCB760` wyłącznie jako `UNVERIFIED`) oraz **bramkę krytyczną: podpompowanie tylnej dźwigni hamulca nożnego przed jazdą**.
- Jeśli użytkownik po sprawdzeniu w dzień przestawi w profilu `rear = "drum"`, moduł 2B przełącza się automatycznie w lekką kartę informacyjną „Tył: bęben (brak płynu/klocków — obsługa szczęk poza tym zakresem)”.

## Moduł 3: Płyn hamulcowy DOT 4 i odpowietrzanie — Przód (+ zakładka/Moduł 3B: Tył)
- **Pierwsza bramka BHP:** okrycie żółtego zbiornika paliwa, lampy, błotnika i owiewek starym ręcznikiem/folią + procedura natychmiastowego spłukania kropli DOT 4 czystą wodą.
- Przełącznik osi: **Przód (prawa klamka → prawy zacisk)** oraz **Tył — warunkowo (dźwignia nożna → tylny zbiorniczek za panelem/setem → tylny zacisk)**.
- Przełącznik metody DIY „bez trzeciej ręki”: klasyczne pompowanie z wężykiem zanurzonym w słoiczku z płynem / wężyk z zaworkiem zwrotnym / strzykawka.
- **Interaktywny symulator hydrauliczny SVG + maszyna stanów:** `zbiorniczek (pompa) → przewód → zacisk → odpowietrznik → wężyk ze słoiczkiem`. Pokazuje bąbelki, zmianę koloru płynu (ciemny stary → jasny świeży) oraz konsekwencje błędów:
  - puszczenie klamki/dźwigni przy otwartym odpowietrzniku → zassanie powietrza,
  - zejście poziomu płynu w zbiorniczku do zera → zapowietrzenie pompy i restart,
  - użycie płaskiego klucza zamiast **6-kątnego oczkowego** na odpowietrzniku → ostrzeżenie o obrobieniu/urwaniu.
- Przypomnienie zakupowe: ilość świeżego płynu z nowej, fabrycznie zamkniętej butelki DOT 4 (wystarczy na przód + ewentualnie tył).

## Funkcje przekrojowe
1. **3 tryby dla każdego modułu:** *Przewodnik (Guided)*, *Egzamin / Symulator wpadek (Challenge)* (m.in. wżery na chromie, obracający się tłumik w ladze, zaolejone klocki, zapieczony odpowietrznik, niepewny punkt podparcia przy kolektorze, zły kształt klocka z katalogu, gorący tłumik przy tylnym zacisku), *Tryb przy motocyklu (Checklist)* (duże przyciski 44–48+ px pod rękawiczkę, **Wake Lock**, szybki zapis pomiarów).
2. **Torba narzędziowa („Spakuj na dół”):** dynamiczna checklista `Narzędzia` / `Chemia i płyny` / `Parking i BHP` / `Części zamienne` aktualizowana zależnie od zaznaczonych modułów (i przełącznika `tylna tarcza: ON/OFF`).
3. **Generator „Briefu dla mechanika”:** po wykryciu Czerwonej Flagi generuje gotową notatkę do skopiowania (dane `SB125Ni` 2012 + wydech + brak stopki centralnej, objaw, co już zdemontowano, stan śrub, posiadane części).
4. **Profil egzemplarza, Kartka pomiarów i Dziennik serwisowy:** ładowany domyślnie z `starter-data/my-bike.template.json`, pełny zapis lokalny (`localStorage`/`IndexedDB`) + eksport/import JSON.
5. **Utylizacja i BHP:** zużyty olej z lag, zużyty DOT 4, zaolejone szmaty → szczelne pojemniki → lokalny PSZOK.

---

# STACK, DESIGN I ARCHITEKTURA

- React + TypeScript + Vite + Tailwind CSS + `vite-plugin-pwa` (100% offline, manifest + ikony iOS/Android/desktop, `viewport-fit=cover`, `safe-area-inset`).
- Czysta separacja: `src/data/specs.ts`, `src/data/tools.ts`, `src/data/procedures/`, `src/engine/simulatorReducer.ts`.
- Ciemny motyw warsztatowy (matowy antracyt/grafit, wysoki kontrast też w słońcu), **ciepły żółty akcent** z mojego `SB125Ni`, monospace `tabular-nums`, statusy zielony / bursztynowy / czerwony. Zero fioletowych gradientów i generycznego AI-UI.

---

# PROTOKÓŁ WYKONANIA (2 ETAPY)

## Etap 1 — Audyt źródeł i architektura (PRZED pisaniem pełnego UI)
1. Przeskanuj `./sources/` (wypisz też 4 obecne zdjęcia w `sources/my-bike/` i sprawdź, których plików z list nadal brakuje).
2. Utwórz `docs/SPEC_AUDIT.md` — tabelę parametrów dla Modułów 1, 2, 2B, 3 i 3B (wartość, status, `sourceRef`, `modelApplicability`, uwagi/pułapki katalogowe).
3. Utwórz `docs/ARCHITECTURE.md` (drzewo plików, model danych, przełącznik tylnej tarczy `disc/drum`, integracja zdjęć i lokalnego uploadu).
4. **Sprawdź flagę na końcu promptu:**
   - `TRYB: ZATRZYMAJ_SIE_PO_ETAPIE_1` → wypisz brakujące pliki/zdjęcia, rozbieżności i krótką listę decyzji do potwierdzenia, następnie **zatrzymaj się przed budową UI**.
   - `TRYB: END_TO_END` → przejdź od razu do Etapu 2, oznaczając brakujące dane jako `UNVERIFIED`.

## Etap 2 — Pełna implementacja, testy i audyt jakości
1. Zbuduj całą aplikację PWA (wszystkie moduły, schematy SVG, 3 tryby, torba, kartka pomiarów, dziennik JSON, Wake Lock, brief dla mechanika).
2. Napisz i uruchom testy jednostkowe (**Vitest**) dla `simulatorReducer.ts` i reguł bezpieczeństwa, sprawdzając m.in.:
   - ostrzeżenie/blokadę montażu nowych klocków przy aktywnej fladze cieknącej lagi,
   - brak możliwości odkręcenia górnego korka lagi przed poluzowaniem górnego `pinch bolt`,
   - bramkę bezpieczeństwa punktu podparcia (wydech + brak stopki centralnej) przed podniesieniem przodu,
   - zapowietrzenie układu DOT 4 przy zejściu poziomu do zera lub puszczeniu klamki/dźwigni przy otwartym odpowietrzniku,
   - wymóg potwierdzenia podpompowania klamki (i dźwigni nożnej w 2B/3B) przed zamknięciem procedury,
   - przełączanie widoczności Modułów 2B/3B oraz listy zakupów zależnie od `brakesLayout.rear`,
   - brak wyświetlania wartości `UNVERIFIED` bez wyraźnego ostrzeżenia.
3. Uruchom `tsc --noEmit` oraz `npm run build` i napraw wszystkie błędy.
4. Przeprowadź audyt z 3 perspektyw (`docs/QA_REVIEW.md`): *Mechanik motocyklowy*, *Amator w rękawiczkach na parkingu (telefon)*, *Projektant UI/UX* — i wdróż krytyczne poprawki.
5. Wypisz zwięzłą instrukcję uruchomienia, instalacji PWA na telefonie i wgrywania zdjęć dziennych.

TRYB: ZATRZYMAJ_SIE_PO_ETAPIE_1
