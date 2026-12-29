# Porównanie serwisówek

Trzy dokumenty dostarczone przez właściciela. **Żaden nie jest dla kodu PD12**, dlatego wszystkie liczby są tropami.

| | Instrukcja SB125Ni | Serwisówka Wolf SB 250 Ni | Serwisówka PA12B/PA12C |
|---|---|---|---|
| Plik | `sb125ni_owner.pdf` | `sb250ni_service.pdf` | `pa12b.pdf` |
| Kod | seria PU12EA-EU | PD25A1 | PA12B, PA12C |
| Co się zgadza | nazwa, tarcze z przodu i z tyłu, koła 17 cali | oznaczenie PD, wtrysk, rama z tylną tarczą 222 mm | przedni zacisk podobny do tego ze zdjęcia |
| Co się różni | kod i moc | pojemność, chłodzenie cieczą, 6 biegów, przedni zacisk i tarcza | gaźnik, tylny bęben, oś M16, rozmiary kół |
| Najlepsza do | ciśnień, luzów, oleju, wymiarów | momentów, lag, tylnego hamulca | przedniego zacisku, kontroli krzyżowej |

## Wymiary użyte w modelu 3D

| Wymiar | SB125Ni, str. 30 | SB 250 Ni, str. 1-9 | W modelu (zmierzone) |
|---|---|---|---|
| Długość | 2010 mm | 2005 mm | 2002 mm |
| Szerokość | 770 mm | 790 mm | 776 mm bez lusterek |
| Wysokość | 1050 mm | 1050 mm | 1065 mm do manetek, 1103 mm do zbiorniczka płynu |
| Rozstaw osi | 1345 mm | 1320 mm | 1345 mm |
| Opona przód | 110/70-17 | 110/70-17 | 110/70-17 |
| Opona tył | 130/70-17 | 140/70-17 | 130/70-17 |
| Tarcza przód | 260 mm | 288 mm | 260 mm |
| Tarcza tył | 222 mm | 222 mm | 222 mm |

Instrukcja nie mówi, do którego punktu mierzy wysokość. Lusterka w modelu sięgają 1267 mm.

Kształty zbiornika, felg, zacisków i wydechu są narysowane na podstawie zdjęć z `sources/my-bike/`. Kąt główki ramy jest oszacowany ze zdjęć, bo nie podaje go żaden z dokumentów.

## Gdzie dokumenty są zgodne

| Parametr | Wartość | Strony |
|---|---|---|
| Olej w jednej ladze | 160–180 ml | SB 250 Ni 12-10, PA12B 11-17 |
| Śruby półek | 29–34 Nm | SB 250 Ni 12-11, PA12B 11-18 |
| Przednia oś | 59–78 Nm | SB 250 Ni 12-8, PA12B 11-2 |
| Odpowietrznik | 8–10 Nm | SB 250 Ni 11-3, PA12B 10-3 |
| Śruba spustowa oleju | 34–44 Nm | SB 250 Ni 1-10, PA12B 1-11 |
| Korek sitka oleju | 13–17 Nm | SB 250 Ni 1-10, PA12B 1-11 |
| Luz łańcucha | 10–20 mm | SB125Ni 20 i obie serwisówki |

Zgodność dwóch dokumentów wzmacnia trop, ale go nie potwierdza.

## Czego nie ma w żadnym dokumencie

- moment górnego korka lagi
- poziom oleju w ladze (air gap)
- lepkość oleju do lag, jest tylko nazwa „Bramax Cushion Oil”
- wymiar uszczelniacza

Aplikacja pokazuje przy nich, jak zdobyć wartość bez warsztatu.

## Uwagi o czytaniu

- `pa12b.pdf` to skany. Strony były czytane jako obrazy.
- W instrukcji SB125Ni są pomyłki, na przykład „auto centrifugal clutch” przy motocyklu ze skrzynią i klamką sprzęgła. Dlatego jej liczby też wymagają sprawdzenia.
