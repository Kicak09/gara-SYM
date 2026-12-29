# Audyt danych technicznych

Stan na 29 grudnia 2026. Tabela pochodzi z `src/data/specs.ts`.

**Wynik: 38 parametrów, 0 potwierdzonych (`VERIFIED`), 38 do zweryfikowania (`UNVERIFIED`). 30 z nich ma trop z podanym źródłem, 8 nie ma żadnej liczby.**

Trop to liczba z dokumentu pokrewnego motocykla. Aplikacja pokazuje go zawsze z etykietą `DO ZWERYFIKOWANIA` i źródłem.

## Dlaczego nic nie jest potwierdzone

Dowód rejestracyjny podaje typ **PD** i homologację `e4*2002/24*2482*04`. Żaden z trzech posiadanych dokumentów nie jest dla kodu PD12. Szczegóły są w [porównaniu serwisówek](MANUALS_COMPARISON.md).

## Co jest w `sources/`

Pliki są tylko lokalnie. Repozytorium jest publiczne, więc `.gitignore` ich nie wpuszcza.

| Folder | Zawartość |
|---|---|
| `my-bike/` | 4 zdjęcia: `02`, `03`, `03b`, `03c` |
| `manuals/` | `sb125ni_owner.pdf`, `sb250ni_service.pdf`, `pa12b.pdf` |
| `oem-diagrams/` | pusto |
| `aftermarket-parts/` | pusto |

## Parametry

| Parametr | Praca | Trop | Skąd trop | Jak potwierdzić | Inne tropy i pułapki |
|---|---|---|---|---|---|
| Wymiar uszczelniacza olejowego lagi (oil seal) [mm] | Uszczelniacze i olej w lagach | średnica wewnętrzna 36 mm | zestaw do Wolfa 125 EFI 2011–2020 u sprzedawcy Pyramid Parts. Inne katalogi podają 35, więc rozstrzyga suwmiarka | Odczytaj nadruk na starym uszczelniaczu i zmierz suwmiarką chromowaną rurę. | Ariete ARI049: 35×48×8/9,5 mm (TCY) — niepotwierdzone na Twojej ladze.<br>Pyramid Parts FDK155068: średnica wewnętrzna 36 mm, Wolf 125 EFI 2011–2020 (jeden sprzedawca).<br>PUŁAPKA: AUTODOC pokazuje też Ariete ARI034 — 41,7×55×8/10,5 mm, do Maico!<br>OEM Wolf 125 EFI 2011–2014 (w katalogu z tylną tarczą): 91255-B9A-000, zastąpiony przez 91255-BAA-000. Katalog nie podaje wymiaru.<br>OEM wersja gaźnikowa 2011–2013, SBN 2014: 51403-BBA-000 — 36×48×11 mm. To inna laga. |
| Pierścień przeciwpyłowy lagi (dust seal) [nr OEM] | Uszczelniacze i olej w lagach | — | — | Schemat OEM lagi dla kodu z tabliczki albo porównanie ze starym pierścieniem. | OEM Wolf 125 EFI 2011–2014: 91256-BAA-000, zastąpiony przez 91256-L3A-000.<br>OEM wersja gaźnikowa: 51402-BBA-000. |
| Ilość oleju w jednej ladze (fork oil capacity) [ml] | Uszczelniacze i olej w lagach | 160–180 ml | serwisówka Wolf SB 250 Ni (PD25A1), str. 12-10 i serwisówka PA12B, str. 11-17. Tylko do fabrycznej lagi | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Front Fork, str. 170). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.<br>Ilość zlanego starego oleju to tylko kontrola krzyżowa — wyciek i resztki ją zaniżają. |
| Poduszka powietrzna / poziom oleju (air gap) [mm] | Uszczelniacze i olej w lagach | — | — | Zmierz poziom w ladze, która nie cieknie, zanim zlejesz olej. Druga ma być taka sama. | Żadna z serwisówek SYM nie podaje poziomu, tylko ilość. |
| Lepkość oleju do lag (fork oil grade) [SAE/W] | Uszczelniacze i olej w lagach | — | — | Etykieta oleju, którym zalano lagi ostatnio, albo serwis SYM po kodzie z tabliczki. | Serwisówki SYM podają tylko nazwę „Bramax Cushion Oil”, bez lepkości. |
| Moment: górny korek lagi (fork cap) [Nm] | Uszczelniacze i olej w lagach | — | — | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.<br>Serwisówki SB 250 Ni i PA12B nie podają momentu korka. |
| Moment: dolna śruba imbusowa tłumika (socket bolt) [Nm] | Uszczelniacze i olej w lagach | — | — | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Front Fork, str. 170). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: śruba zaciskowa górnej półki (upper pinch bolt) [Nm] | Uszczelniacze i olej w lagach | 29–34 Nm (3,0–3,5 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 12-11 i serwisówka PA12B, str. 11-18 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16; Steering Stem, str. 175). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.<br>Górna i dolna półka często mają różne momenty — sprawdź każdą osobno. |
| Moment: śruba zaciskowa dolnej półki (lower pinch bolt) [Nm] | Uszczelniacze i olej w lagach | 29–34 Nm (3,0–3,5 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 12-11 i serwisówka PA12B, str. 11-18 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16; Steering Stem, str. 175). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: oś przedniego koła (front axle nut) [Nm] | Uszczelniacze i olej w lagach | 59–78 Nm (6,0–8,0 kgf·m), gwint M12 | serwisówka Wolf SB 250 Ni (PD25A1), str. 12-8 i serwisówka PA12B, str. 11-2 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16; Front Wheel, str. 166). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: śruby przedniego błotnika (front fender bolts) [Nm] | Uszczelniacze i olej w lagach | — | — | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16). | Ogólna tabela śrub SYM (SB 250 Ni str. 1-11): M6 8–12 Nm, M8 18–25 Nm, M10 29–39 Nm, M12 49–59 Nm. Liczy się średnica gwintu, nie rozmiar klucza. |
| Klocki PRZÓD, prawy zacisk (front brake pads) [nr części] | Klocki hamulcowe przód | — | — | Porównaj kształt i wymiary ze zdjętym klockiem — odrysuj go na kartce z linijką. | OEM Wolf 125 EFI: 43108-HMA-000-A, zastąpiony przez 43108-L1A-000-A. Katalog nazywa go „rear”, choć leży na schemacie przy przednim zacisku.<br>OEM zacisk 45100-B9A-000 jest ten sam w EFI, gaźnikowej i SB125Ni 2018.<br>TRW MCB800 / MCB800SRM: 93,6×35,8×10,1 mm (dla SB12N 11–16).<br>Brembo 07040 / 07040XS: wys. 35,8, gr. 10,1 mm.<br>EBC SFA427 / SFA427HH: 94×36,1×10,3 mm.<br>Ferodo FDB2226EF (listowane dla SB125Ni 2011).<br>EBC FA179 (listowane dla Wolf SB125 11–15) — inny kształt! |
| Minimalna grubość okładziny, przód (pad wear limit) [mm] | Klocki hamulcowe przód | rowek zużycia na okładzinie | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-7 i serwisówka PA12B, str. 10-7: rowek zniknął, klocki do wymiany | Rowek/znacznik zużycia na klocku, ulotka producenta klocków lub serwisówka. | — |
| Moment: śruby mocujące przedni zacisk (caliper mount bolts) [Nm] | Uszczelniacze i olej w lagach, Klocki hamulcowe przód | 30–34 Nm (3,1–3,5 kgf·m) | serwisówka PA12B, str. 10-7, zacisk podobny do Twojego. W SB 250 Ni jest inny zacisk: 34–44 Nm | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Brake Caliper, str. 148). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Moment: pin klocków, przód (pad pin) [Nm] | Klocki hamulcowe przód | 15–20 Nm (1,5–2,0 kgf·m) | serwisówka PA12B, str. 10-8, śruby prowadzące klocków | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Brake Caliper, str. 148). | Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop. |
| Minimalna grubość przedniej tarczy (MIN. TH.) [mm] | Klocki hamulcowe przód | szukaj napisu MIN. TH. | serwisówki podają 4,5 mm (tarcza 288 mm) i 3,0 mm (tarcza 240 mm), a SB125Ni ma 260 mm. Żadna z tych liczb nie jest pewna | Odczytaj MIN. TH. wybite na tarczy. | ManualsLib: Brake Disk, str. 150. |
| Klocki TYŁ (rear brake pads) [nr części] | Klocki hamulcowe tył | — | — | Najpierw potwierdź tarczę w dzień, potem porównaj klocek ze starym. | OEM Wolf 125 EFI: 43108-B7A-000-A, zastąpiony przez 43108-BAA-000-A.<br>Brembo 07GR5209: 94/73×47×8,7–10,7 mm.<br>TRW MCB760 / MCB760SI: 94/73×47×8,7–10,7 mm. |
| Minimalna grubość okładziny, tył (pad wear limit) [mm] | Klocki hamulcowe tył | rowek zużycia na okładzinie | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-8: rowek zniknął, klocki do wymiany | Rowek/znacznik zużycia na klocku lub ulotka producenta klocków. | — |
| Moment: śruby mocujące tylny zacisk (caliper mount bolts) [Nm] | Klocki hamulcowe tył | 30–34 Nm (3,1–3,5 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-8. Rysunek na str. 11-2 podaje mniej: 24–29 Nm | Serwisówka dla wersji z tylną tarczą. | Starsza serwisówka PA12B opisuje z tyłu głównie bęben. |
| Moment: pin klocków, tył (pad pin) [Nm] | Klocki hamulcowe tył | 15–20 Nm (1,5–2,0 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-8 | Serwisówka dla wersji z tylną tarczą. | — |
| Minimalna grubość tylnej tarczy (MIN. TH.) [mm] | Klocki hamulcowe tył | 3,0 mm (nowa 4,0 mm) | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-3, tarcza 222 mm. Instrukcja SB125Ni też podaje 222 mm | Odczytaj MIN. TH. wybite na tarczy. | — |
| Klasa płynu hamulcowego (brake fluid) | Płyn hamulcowy przód, Płyn hamulcowy tył | DOT 4 | baza Louis dla SB125Ni. serwisówka Wolf SB 250 Ni (PD25A1), str. 2-10: DOT 3 lub DOT 4 | Przeczytaj napis na wieczku zbiorniczka — przód i tył osobno. | Powszechnie DOT 4 w modelach Wolf 125. |
| Moment: odpowietrznik, przód (bleeder valve) [Nm] | Płyn hamulcowy przód | 8–10 Nm (0,8–1,0 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-3 i serwisówka PA12B, str. 10-3 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Brake Caliper, str. 148). | Delikatny gwint — tylko klucz oczkowy 6-kątny i wyczucie. |
| Moment: odpowietrznik, tył (bleeder valve) [Nm] | Płyn hamulcowy tył | 8–10 Nm (0,8–1,0 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 11-3 | Serwisówka dla wersji z tylną tarczą. | Delikatny gwint — tylko klucz oczkowy 6-kątny i wyczucie. |
| Luz łańcucha (chain slack) [mm] | Łańcuch: czyszczenie, luz, smar | 10–20 mm | instrukcja SB125Ni (seria PU12EA-EU), str. 20. To samo w obu serwisówkach | Naklejka na wahaczu albo instrukcja z kodem z tabliczki. | Mierz w najciaśniejszym miejscu, bo łańcuch zużywa się nierówno. |
| Moment: nakrętka tylnej osi (rear axle nut) [Nm] | Łańcuch: czyszczenie, luz, smar | 98–118 Nm (10,0–12,0 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 13-5 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Rear Wheel, str. 179). | PA12B str. 1-12: 108–127 Nm, ale tam jest oś M16 i bęben. SB 250 Ni ma M14.<br>Napinacze po regulacji: SB 250 Ni i PA12B, 39–49 Nm dla nakrętki tulei, której u Ciebie może nie być. |
| Olej silnikowy (engine oil) | Olej silnikowy i sitko | SAE 10W-30, API SH/CD lub lepszy | instrukcja SB125Ni (seria PU12EA-EU), str. 17. Poniżej zera 5W-40. Baza Louis podaje 10W-40 | Instrukcja użytkownika. Kup olej motocyklowy do mokrego sprzęgła (oznaczenie JASO MA). | Baza Louis dla SB125Ni od 2011: 10W-40, API SJ.<br>Serwisówki PA12B i SB 250 Ni: 10W-30. |
| Ilość oleju przy wymianie (oil capacity) [l] | Olej silnikowy i sitko | ok. 0,8–0,85 l przy wymianie | instrukcja SB125Ni (seria PU12EA-EU), str. 17 i 30 (dwie strony podają różne liczby). Rozstrzyga okienko w silniku | Wlej mniej, niż podaje trop, i dolewaj do górnej kreski w okienku. | Instrukcja SB125Ni str. 17: całość 0,9 l, wymiana 0,8 l. Str. 30: całość 1,0 l, wymiana 0,85 l.<br>Baza Louis: co najmniej 1,0 l z filtrem.<br>PA12B: 1,0 l przy wymianie, inny silnik. |
| Moment: śruba spustowa oleju (drain bolt) [Nm] | Olej silnikowy i sitko | 34–44 Nm (3,5–4,5 kgf·m), gwint M12 | serwisówka Wolf SB 250 Ni (PD25A1), str. 1-10 i serwisówka PA12B, str. 1-11 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16). | Gwint w aluminium. Nowa podkładka uszczelnia, nie siła. |
| Moment: korek sitka oleju (strainer cap) [Nm] | Olej silnikowy i sitko | 13–17 Nm (1,3–1,7 kgf·m) | serwisówka Wolf SB 250 Ni (PD25A1), str. 1-10 i serwisówka PA12B, str. 1-11 | Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: Torque Values, str. 16). | Duży korek, mały moment. Uszczelnia o-ring. |
| Ciśnienie, przednia opona (front tyre pressure) [bar] | Zimowanie i start wiosną | 2,0 bar na zimno | instrukcja SB125Ni (seria PU12EA-EU), str. 30 i baza Louis. Str. 16 tej samej instrukcji podaje 1,75 | Naklejka na wahaczu lub osłonie łańcucha. Mierz na zimnej oponie. | Instrukcja podaje kg/cm². 1 kg/cm² to około 0,98 bar. |
| Ciśnienie, tylna opona (rear tyre pressure) [bar] | Zimowanie i start wiosną | 2,0 bar solo, 2,25 bar we dwoje | instrukcja SB125Ni (seria PU12EA-EU), str. 30 | Naklejka na wahaczu lub osłonie łańcucha. Mierz na zimnej oponie. | Baza Louis: 2,0 bar, z obciążeniem 2,4 bar. |
| Najmniejszy bieżnik (tread depth) [mm] | Zimowanie i start wiosną | przód 1,5 mm, tył 2,0 mm | serwisówka Wolf SB 250 Ni (PD25A1), str. 2-11 | Znacznik zużycia TWI na boku opony. | — |
| Jałowy skok klamki hamulca (front brake free play) [mm] | Zimowanie i start wiosną | 10–20 mm | instrukcja SB125Ni (seria PU12EA-EU), str. 18 | Instrukcja z kodem z tabliczki. | — |
| Jałowy skok pedału hamulca (rear brake free play) [mm] | Zimowanie i start wiosną | 20–30 mm | instrukcja SB125Ni (seria PU12EA-EU), str. 18 | Instrukcja z kodem z tabliczki. | — |
| Jałowy skok klamki sprzęgła (clutch free play) [mm] | Zimowanie i start wiosną | 10–20 mm | instrukcja SB125Ni (seria PU12EA-EU), str. 19 | Instrukcja z kodem z tabliczki. | SB 250 Ni str. 2-12 i instrukcja SB125Ni podają to samo. |
| Luz manetki gazu (throttle free play) [mm] | Zimowanie i start wiosną | 2–6 mm | instrukcja SB125Ni (seria PU12EA-EU), str. 19 | Instrukcja z kodem z tabliczki. | SB 250 Ni str. 2-6 podaje to samo. |
| Akumulator (battery) | Zimowanie i start wiosną | YTX9-BS, 9 Ah | instrukcja SB125Ni (seria PU12EA-EU), str. 30 | Napis na akumulatorze, który jest w motocyklu. | SB 250 Ni ma inny: GT12A-BS. |

## Rozbieżności

1. **Wersja.** Rocznik 2012 pasuje do EFI i do gaźnikowej. Typ PD z rejestracji, okrągła tylna tarcza i rura załamana w „V” wskazują na EFI (`PD12A1-6`).
2. **Tylny hamulec.** Katalog EFI i instrukcja SB125Ni podają tarczę, a [1000PS](https://www.1000ps.com/en-us/comparison/258387/sym-wolf-sb125ni-2016-vs-sym-wolf-sb125ni-2011) bęben dla rocznika 2011. Na zdjęciu widać tarczę. Do potwierdzenia w dzień.
3. **Uszczelniacz lagi.** 35 mm (Ariete ARI049) albo 36 mm (Pyramid Parts, OEM 51403-BBA-000). Rozstrzyga suwmiarka i nadruk na starym uszczelniaczu.
4. **Ilość oleju silnikowego.** Instrukcja SB125Ni podaje 0,8 l na str. 17 i 0,85 l na str. 30. Rozstrzyga okienko w silniku.
5. **Ciśnienie z przodu.** Ta sama instrukcja podaje 1,75 na str. 16 i 2,00 kg/cm² na str. 30.
6. **Moc.** Dowód rejestracyjny: 7,95 kW. Instrukcja serii PU12EA-EU: 7,6 kW. To kolejny znak, że instrukcja opisuje inną wersję.
7. **Śruby tylnego zacisku.** Serwisówka SB 250 Ni podaje 30–34 Nm na str. 11-8 i 24–29 Nm na str. 11-2.
8. **Felgi.** Zakrzywionych ramion ze zdjęć nie ma na rysunkach żadnej wersji z 2012 roku.
9. **Przednie klocki.** Katalog opisuje klocek przy przednim zacisku jako „REAR BRAKE PAD SET”. Porównaj kształt ze starym.

## Jak zmienić status

- **Pomiar lub odczyt własny**: wpisz w aplikacji razem ze źródłem. Status: `USER_MEASURED`.
- **Serwisówka dla PD12**: dodaj plik do `sources/manuals/`, a w `specs.ts` ustaw `status: 'VERIFIED'` i `sourceRef` ze stroną. Test odrzuci `VERIFIED` bez źródła.
- Jeśli podzespół jest oznaczony jako zmieniany, dane z serwisówki Wolfa wracają do `DO ZWERYFIKOWANIA`.
