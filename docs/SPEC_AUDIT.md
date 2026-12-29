# Audyt danych technicznych

Stan na grudzień 2026. Tabela pochodzi z `src/data/specs.ts`.

**Wynik: 24 parametry, 0 potwierdzonych (`VERIFIED`), 24 do zweryfikowania (`UNVERIFIED`).**
W `sources/` nie ma jeszcze serwisówki ani schematów, więc żadna liczba nie ma dowodu. Aplikacja pokazuje przy nich `DO ZWERYFIKOWANIA`.

## Co jest w `sources/`

| Folder | Zawartość | Czego brakuje |
|---|---|---|
| `my-bike/` | 4 zdjęcia: `02`, `03`, `03b`, `03c` (tylko lokalnie, nie w repozytorium) | Zbliżenia z `PHOTO_SHOT_LIST.md`. Nie są wymagane do pracy z aplikacją. |
| `manuals/` | pusto | Serwisówka dla wersji z pola D.2 albo z tabliczki |
| `oem-diagrams/` | pusto | Schematy lag i tylnego hamulca |
| `aftermarket-parts/` | pusto | Dane wydechu |

## Co udało się sprawdzić w sieci

- **OemMotorParts**: dostępny. Numery części i rysunki czterech wersji, zestawione w `OEM_PARTS_COMPARISON.md`. Bez momentów, ilości oleju i wymiaru uszczelniacza EFI.
- **ManualsLib i bike-parts-sym.com**: odpowiadają błędem 403 na pobieranie automatyczne. Nie obchodziłem tej blokady. Trzeba je otworzyć samodzielnie w przeglądarce.
- Wyszukiwarka nie znalazła ilości oleju w ladze ani momentów dla SB125Ni.

## Parametry

| Parametr | Moduł | Wartość | Status | Źródło | Jak potwierdzić | Tropy i pułapki |
|---|---|---|---|---|---|---|
| Wymiar uszczelniacza olejowego lagi (oil seal) | forks | — | UNVERIFIED | — | Odczytaj nadruk na starym uszczelniaczu i zmierz suwmiarką chromowaną rurę. | Ariete ARI049: 35×48×8/9,5 mm (TCY) — niepotwierdzone na Twojej ladze.<br>PUŁAPKA: AUTODOC pokazuje też Ariete ARI034 — 41,7×55×8/10,5 mm, do Maico!<br>OEM Wolf 125 EFI 2011–2014 (w katalogu z tylną tarczą): 91255-B9A-000, zastąpiony przez 91255-BAA-000. Katalog nie podaje wymiaru.<br>OEM wersja gaźnikowa 2011–2013, SBN 2014: 51403-BBA-000 — 36×48×11 mm. To inna laga. |
| Pierścień przeciwpyłowy lagi (dust seal) | forks | — | UNVERIFIED | — | Schemat OEM lagi dla kodu z tabliczki albo porównanie ze starym pierścieniem. | OEM Wolf 125 EFI 2011–2014: 91256-BAA-000, zastąpiony przez 91256-L3A-000.<br>OEM wersja gaźnikowa: 51402-BBA-000. |
| Ilość oleju w jednej ladze (fork oil capacity) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Front Fork, str. 170). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.<br>Ilość zlanego starego oleju to tylko kontrola krzyżowa — wyciek i resztki ją zaniżają. |
| Poduszka powietrzna / poziom oleju (air gap) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Front Fork, str. 170). | — |
| Lepkość oleju do lag (fork oil grade) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Specifications, str. 14 lub Front Fork, str. 170). | — |
| Moment: górny korek lagi (fork cap) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Torque Values, str. 16). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: dolna śruba imbusowa tłumika (socket bolt) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Front Fork, str. 170). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: śruba zaciskowa górnej półki (upper pinch bolt) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Torque Values, str. 16; Steering Stem, str. 175). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.<br>Górna i dolna półka często mają różne momenty — sprawdź każdą osobno. |
| Moment: śruba zaciskowa dolnej półki (lower pinch bolt) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Torque Values, str. 16; Steering Stem, str. 175). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: oś przedniego koła (front axle nut) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Torque Values, str. 16; Front Wheel, str. 166). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: śruby przedniego błotnika (front fender bolts) | forks | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Torque Values, str. 16). | — |
| Klocki PRZÓD, prawy zacisk (front brake pads) | pads_front | — | UNVERIFIED | — | Porównaj kształt i wymiary ze zdjętym klockiem — odrysuj go na kartce z linijką. | OEM Wolf 125 EFI: 43108-HMA-000-A, zastąpiony przez 43108-L1A-000-A. Katalog nazywa go „rear”, choć leży na schemacie przy przednim zacisku.<br>OEM zacisk 45100-B9A-000 jest ten sam w EFI, gaźnikowej i SB125Ni 2018.<br>TRW MCB800 / MCB800SRM: 93,6×35,8×10,1 mm (dla SB12N 11–16).<br>Brembo 07040 / 07040XS: wys. 35,8, gr. 10,1 mm.<br>EBC SFA427 / SFA427HH: 94×36,1×10,3 mm.<br>Ferodo FDB2226EF (listowane dla SB125Ni 2011).<br>EBC FA179 (listowane dla Wolf SB125 11–15) — inny kształt! |
| Minimalna grubość okładziny, przód (pad wear limit) | pads_front | — | UNVERIFIED | — | Rowek/znacznik zużycia na klocku, ulotka producenta klocków lub serwisówka. | — |
| Moment: śruby mocujące przedni zacisk (caliper mount bolts) | forks, pads_front | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Brake Caliper, str. 148). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: pin klocków, przód (pad pin) | pads_front | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Brake Caliper, str. 148). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Minimalna grubość przedniej tarczy (MIN. TH.) | pads_front | — | UNVERIFIED | — | Odczytaj MIN. TH. wybite na tarczy. | ManualsLib: Brake Disk, str. 150. |
| Klocki TYŁ (rear brake pads) | pads_rear | — | UNVERIFIED | — | Najpierw potwierdź tarczę w dzień, potem porównaj klocek ze starym. | OEM Wolf 125 EFI: 43108-B7A-000-A, zastąpiony przez 43108-BAA-000-A.<br>Brembo 07GR5209: 94/73×47×8,7–10,7 mm.<br>TRW MCB760 / MCB760SI: 94/73×47×8,7–10,7 mm. |
| Minimalna grubość okładziny, tył (pad wear limit) | pads_rear | — | UNVERIFIED | — | Rowek/znacznik zużycia na klocku lub ulotka producenta klocków. | — |
| Moment: śruby mocujące tylny zacisk (caliper mount bolts) | pads_rear | — | UNVERIFIED | — | Serwisówka dla wersji z tylną tarczą. | Starsza serwisówka PA12B opisuje z tyłu głównie bęben. |
| Moment: pin klocków, tył (pad pin) | pads_rear | — | UNVERIFIED | — | Serwisówka dla wersji z tylną tarczą. | — |
| Minimalna grubość tylnej tarczy (MIN. TH.) | pads_rear | — | UNVERIFIED | — | Odczytaj MIN. TH. wybite na tarczy. | — |
| Klasa płynu hamulcowego (brake fluid) | fluid_front, fluid_rear | DOT 4 | UNVERIFIED | — | Przeczytaj napis na wieczku zbiorniczka — przód i tył osobno. | Powszechnie DOT 4 w modelach Wolf 125. |
| Moment: odpowietrznik, przód (bleeder valve) | fluid_front | — | UNVERIFIED | — | Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: Brake Caliper, str. 148). | Delikatny gwint — tylko klucz oczkowy 6-kątny i wyczucie. |
| Moment: odpowietrznik, tył (bleeder valve) | fluid_rear | — | UNVERIFIED | — | Serwisówka dla wersji z tylną tarczą. | Delikatny gwint — tylko klucz oczkowy 6-kątny i wyczucie. |

## Rozbieżności

1. **Wersja.** Rocznik 2012 pasuje do EFI (2011–2014) i do gaźnikowej (2011–2013). Okrągła tylna tarcza i rura załamana w „V” wskazują na EFI, ale motocykl był przerabiany. Typ **PD** z rejestracji też wskazuje na EFI (`PD12A1-6`). To najmocniejszy ślad. Ostatecznie potwierdzi go wtrysk pod bakiem i pełny kod z tabliczki.
2. **Tylny hamulec.** Katalog OEM daje tarczę wersji EFI, a [1000PS](https://www.1000ps.com/en-us/comparison/258387/sym-wolf-sb125ni-2016-vs-sym-wolf-sb125ni-2011) podaje bęben dla SB125Ni 2011. Na zdjęciu widać tarczę. Status: do potwierdzenia w dzień.
3. **Uszczelniacz lagi.** 35 mm (Ariete ARI049) albo 36 mm (OEM 51403-BBA-000). Rozstrzyga suwmiarka i nadruk na starym uszczelniaczu.
4. **Felgi.** Zakrzywionych ramion ze zdjęć nie ma na rysunkach żadnej wersji z 2012 roku. Felgi mogły zostać zmienione albo rysunek katalogowy jest inny niż wyrób.
5. **Przednie klocki.** Katalog opisuje klocek przy przednim zacisku jako „REAR BRAKE PAD SET”. Porównaj kształt ze starym.

## Uwagi do paczki startowej

- Szkielet łączył górną i dolną śrubę zaciskową oraz przedni i tylny odpowietrznik. Są teraz osobno.
- Dodane parametry: minimalna grubość okładzin, moment tylnego pinu, moment błotnika.
- Podpowiedź „szeroka deska pod silnikiem” zmieniona na wąski kloc lub stojak pod główkę ramy. Na zdjęciu `03c` rura jest najniższym punktem.
- Smar miedziany zastąpiony silikonowym lub ceramicznym na prowadnicach, bo miedziany może uszkodzić gumowe osłony.
- Dodane kroki: podkładki dolnej śruby tłumika, docieranie klocków, zakaz naciskania klamki przy zdjętym zacisku, potwierdzenie momentów przed jazdą.

## Jak zmienić status

- **Pomiar lub odczyt własny**: wpisz w aplikacji razem ze źródłem. Status: `USER_MEASURED`.
- **Serwisówka**: dodaj plik do `sources/manuals/`, a w `specs.ts` ustaw `status: 'VERIFIED'` i `sourceRef` ze stroną. Test odrzuci `VERIFIED` bez źródła.
- Jeśli podzespół jest oznaczony jako zmieniany, dane z serwisówki Wolfa wracają do `DO ZWERYFIKOWANIA`.
