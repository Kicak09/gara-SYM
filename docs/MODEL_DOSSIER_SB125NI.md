# Karta modelu: SYM Wolf 125 / SB125Ni (2012) — wersja v2 (po zdjęciach)

Ten dokument łączy **fakty potwierdzone bezpośrednio na Twoich 4 zdjęciach** z rozbieżnościami katalogowymi wykrytymi w źródłach online. To punkt odniesienia dla Opusa 5.6 przed budową UI i przed zamówieniem części.

---

## 1. Co już wiemy z Twoich zdjęć (`sources/my-bike/`)

| Cecha | Obserwacja ze zdjęć | Plik źródłowy | Status |
| :--- | :--- | :--- | :--- |
| Kolor i oznaczenia | Żółty lakier, napis `SYM` na owiewce zbiornika, czarno-żółta naklejka `Muc-Off`, napis `Wolf` na czarnym panelu bocznym, oznaczenie `SB125Ni` na żółtej tylnej owiewce | `02`, `03`, `03c` | `USER_PHOTO_CONFIRMED` |
| Przedni hamulec | Nawiercana tarcza + zacisk po **prawej stronie** za prawą golenią (brak zacisku po lewej) | `03`, `03c` | `USER_PHOTO_CONFIRMED` |
| **Tylny hamulec (KOREKTA v2!)** | Przez prawe tylne koło / okolice wydechu wyraźnie widać **nawiercaną tarczę hamulcową** (a nie zamknięty bęben!) | `03_bike_right_full_dusk.jpg` | `VISIBLE_VERIFY_IN_DAYLIGHT` (potwierdzić zacisk, klocki i zbiorniczek w dzień!) |
| Przednie lagi i błotnik | Odsłonięte chromowane rury nośne (**brak harmonijek**), czarne golenie, wysoki żółty błotnik zachodzący na boki rur | `03c`, `02`, `03` | `USER_PHOTO_CONFIRMED` |
| Felgi | Czarne, 5-ramienne o zakrzywionych szprychach | `03c`, `02` | `USER_PHOTO_CONFIRMED` |
| Kokpit i pompa przód | Okrągły obrotomierz analogowy + mały wyświetlacz LCD; czarny zbiorniczek płynu hamulcowego przy prawej manetce | `03`, `03b` | `USER_PHOTO_CONFIRMED` |
| Stopka | Widoczna wyłącznie stopka boczna; **brak stopki centralnej** na lewym boku | `02`, `03c` | `USER_PHOTO_CONFIRMED` |
| Układ wydechowy | Krótki czarny tłumik akcesoryjny z karbonową końcówką (czerwono-biały emblemat), rura łącząca pod uchwytem prawego podnóżka kierowcy. Z przodu pod silnikiem widoczna nisko biegnąca czarna rura (kolektor vs dolna rura ramy — wymaga zdjęcia dziennego od spodu!) | `03`, `03b`, `03c` | `USER_PHOTO_CONFIRMED_NEEDS_UNDER_SHOT` |

---

## 2. Kody modelu i kluczowe rozbieżności (rozstrzyga tabliczka znamionowa!)

W sieci pod nazwą *SYM Wolf 125* / *SB125Ni* (szczególnie wokół roczników 2011–2014 i późniejszych) mieszają się **co najmniej 5 różnych oznaczeń katalogowych**:

| Kod modelu spotykany w katalogach | Roczniki / uwagi | Wpływ na części i procedury |
| :--- | :--- | :--- |
| **`PA12B`** (*Wolf 125 / Classic 125*) | Starsza gaźnikowa — do niej odnosi się popularna 231-str. serwisówka na ManualsLib | Procedury ogólne pomocne, ale liczby (ml, Nm, wymiary uszczelniaczy, hamulce) **traktować jako `UNVERIFIED` dla `SB125Ni`!** |
| **`PD12A1-6`** (*Wolf 125 EFI*) | 2011–2014 (w katalogu `bike-parts-sym.com` ma m.in. sekcje `LEFT-RIGHT FRONT FORK` i `FRONT BRAKE - FOOT MASTER CYLINDER`!) | Główny kandydat OEM dla wtryskowego `SB125Ni` z 2012 r. — **zweryfikować po tabliczce/VIN!** |
| **`PU12E1-6` (L1–L6)** (*Wolf Carburated 125*) | Występuje w katalogu `bike-parts-sym.com` na rok 2012 | Wersja gaźnikowa z 2012 r. — sprawdź pod bakiem (gaźnik vs przepustnica EFI) i na tabliczce! |
| **`SBN (L4)`** | Odmiana katalogowa OEM | Uwaga na uszczelniacz `51403-BBA-000` (36×48×11 mm — **inna średnica rury** niż 35 mm!) |
| **`PU12EA-EU` (L8–M0)** (*Wolf SB125Ni*) | Późniejsza wersja Euro 4 (np. 2018–2020) | Nie kopiować w ciemno do rocznika 2012! |

---

## 3. Najważniejsze pułapki katalogowe w zamiennikach (dlaczego NIE zamawiać „w ciemno”)

1. **Uszczelniacze lag — ewidentny chaos w sklepach:**
   - AUTODOC dla *Wolf SB125Ni* pokazuje m.in. `Ariete ARI049` (**35×48×8/9,5 mm**, typ TCY), **ale równocześnie błędnie wyświetla `Ariete ARI034`** (który według specyfikacji samego AUTODOC ma wymiar **41,7×55×8/10,5 mm** i jest do motocykli Maico!).
   - OEM `PD12A1-6`: trop `91255-B9A-000` / `91255-BAA-000` (olejowy) oraz `91256-BAA-000` / `91256-L3A-000` (przeciwpyłowy).
   - OEM `SBN (L4)`: trop `51403-BBA-000` (**36×48×11 mm**).
   - **Rozstrzygnięcie:** 1) kod modelu z tabliczki, 2) pomiar suwmiarką chromowanej rury lagi (35 vs 36 mm), 3) nadruk na starym uszczelniaczu po rozbiórce.
2. **Hamulec tylny (tarcza vs bęben):**
   - Starsze recenzje brytyjskie (2011) podają bęben z tyłu; nowsze zestawienia i sprzedawcy klocków (`Brembo 07GR5209`, `TRW MCB760`) oraz katalog `PD12A1-6` (pozycja `FOOT MASTER CYLINDER`) wskazują na tylną tarczę. Twoje zdjęcie `03_bike_right_full_dusk.jpg` również pokazuje nawiercaną tarczę.
   - **Rozstrzygnięcie:** jedno ostre zdjęcie dzienne prawego tylnego koła (zacisk + tarcza) i tylnego zbiorniczka płynu.
3. **Klocki hamulcowe przód i tył (tropy — NIE zamawiać bez porównania kształtu i wymiarów!):**
   - Przód (spotykane w katalogach dla Wolf / SB125Ni / SB12N): `TRW MCB800` / `MCB800SRM` (`93,6×35,8×10,1 mm`), `EBC SFA427` / `SFA427HH` (`94×36,1×10,3 mm`), `Brembo 07040` / `07040XS` (`35,8×10,1 mm`), `Ferodo FDB2226EF`, `EBC FA179`. (Różne kształty/wymiary!)
   - Tył (jeśli potwierdzisz tarczę w dzień): `Brembo 07GR5209` / `TRW MCB760` / `MCB760SI` (`94/73×47×8,7–10,7 mm`).
   - **Rozstrzygnięcie:** odrysowanie lub sfotografowanie zdjętego klocka z linijką / suwmiarką przed zakupem lub porównanie z kartką katalogową producenta przed montażem.

---

## 4. Kolejność prac i specyfika mojego egzemplarza bez garażu
1. **Lagi najpierw** (Etap A parking → Etap B czysty stół w domu → Etap C montaż) — brak stopki centralnej + niska czarna rura pod silnikiem + wymieniony wydech = **obowiązkowe zdjęcie dzienne od spodu przed podłożeniem lewarka!**
2. **Klocki przód (prawy zacisk)** + warunkowo **klocki tył (tarcza — uwaga na ostygły wydech!)**.
3. **Płyn DOT 4 i odpowietrzanie** (przód + warunkowo tył) — ochrona żółtego lakieru na zbiorniku/błotniku/owiewkach, klucz **6-kątny oczkowy** do odpowietrznika, nowa zamknięta butelka DOT 4 (kup 0,5 l, jeśli oba obwody są hydrauliczne, zwykle z zapasem).
