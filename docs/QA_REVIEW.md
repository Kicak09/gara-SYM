# Przegląd jakości

Przegląd zrobiony na kodzie i w emulowanym Chromium (Pixel 7, 320 px i 1280 px). **Nie był sprawdzany na prawdziwym telefonie ani przy motocyklu.**

## Mechanik motocyklowy

| Uwaga | Co zrobiono |
|---|---|
| Pracę dało się zamknąć bez znajomości momentów osi i zacisku | Bramki końcowe pytają, czy momenty są z serwisówki albo sprawdził je warsztat |
| W module 2B brakowało dokręcenia śrub zacisku | Dodane |
| Nakrętka osi jest według katalogu samohamowna | Dodana kontrola nakrętki |
| Szeroka deska pod silnikiem oprze się na rurze | Wąski kloc albo stojak pod główkę ramy, bramka krytyczna przed podniesieniem |
| Smar miedziany przy gumowych osłonach | Zamieniony na silikonowy lub ceramiczny |
| Kolejność części w ladze to układ typowy | Ostrzeżenie w kroku i pod rysunkiem |

Otwarte: procedur nie sprawdził mechanik, a żaden moment ani ilość oleju nie jest potwierdzona.

## Amator w rękawiczkach na parkingu

| Uwaga | Co zrobiono |
|---|---|
| Przyciski | Co najmniej 44 px, główne 56–64 px. Sprawdzone automatycznie na wszystkich ekranach |
| Ekran gaśnie | Wake Lock w trybie „Przy motocyklu”, z komunikatem, gdy telefon odmówi |
| Pytanie „co teraz?” | Ekran startowy pokazuje jeden następny krok |
| Przypadkowe skasowanie | Usuwanie wymaga drugiego dotknięcia |
| Brak zasięgu | Pełny start offline sprawdzony po odcięciu sieci |

Otwarte: czytelność w pełnym słońcu i obsługa w grubych rękawicach wymagają próby na miejscu.

## Projektant UI/UX

| Uwaga | Co zrobiono |
|---|---|
| Etykiety nachodziły na rysunek zacisku i układu hydraulicznego | Przesunięte |
| Przy osłanianiu lakieru opisywany był błotnik zamiast zbiornika | Punkt główny wybiera teraz procedura |
| Dwa ekrany wystawały przy 320 px | Przełączniki się zawijają, liczniki są węższe |
| Pas ostrzegawczy traci znaczenie, gdy jest wszędzie | Tylko przy bramkach krytycznych |
| Sam kolor nie wystarczy | Statusy mają też tekst lub znak |

## Co było uruchomione

- `npm test`, `npm run typecheck`, `npm run build`
- Przejście wszystkich pięciu modułów od pierwszego do ostatniego kroku
- Blokada klocków przy cieknącej ladze, czerwona flaga i notatka dla mechanika, VIN poza notatką
- Eksport, odrzucenie złego pliku, import, dodanie zdjęcia, przełączenie na bęben
- Ponowne otwarcie bez sieci, ze zdjęciami i czcionkami
