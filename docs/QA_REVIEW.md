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

Otwarte: procedur nie sprawdził mechanik, a żaden moment ani ilość oleju nie jest potwierdzona. Aplikacja pokazuje tropy z pokrewnych serwisówek.

## Amator w rękawiczkach na parkingu

| Uwaga | Co zrobiono |
|---|---|
| Przyciski | Co najmniej 44 px, główne 56–64 px. Sprawdzone automatycznie na wszystkich ekranach |
| Ekran gaśnie | Wake Lock w trybie „Przy motocyklu”, z komunikatem, gdy telefon odmówi |
| Pytanie „co teraz?” | Lista do pracy pokazuje jeden następny krok |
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

## Model 3D i symulator

| Uwaga | Co zrobiono |
|---|---|
| Aplikacja wyglądała jak instrukcja | Garaż 3D jako ekran główny, każdy krok jako scena na modelu |
| Podgląd wymagał odhaczania | Symulator niczego nie blokuje. Blokady są tylko na liście do pracy przy motocyklu |
| Po skończonej pracy jakaś część mogłaby zostać na stole | Test sprawdza, czy po każdej pracy motocykl jest złożony. Celowo zepsuta scena go nie przechodzi |
| Rozwinięta lista kroków chowała się pod panelem | Lista jest nad panelem, a panel zwija się przy zmianie kroku |
| Ciemny pas na ekranie w poziomie | Płótno kończy się nad dolnym paskiem |
| Na wolnym telefonie animacja szła w zwolnionym tempie | Trzyma czas rzeczywisty, dopóki klatka trwa krócej niż 0,12 s |
| Po ostatniej klatce przycisk zostawał na „Pauza” | Koniec animacji jest teraz zawsze zgłaszany, więc pokazuje się „Powtórz” |
| Kilka części nie wracało po pracy na miejsce, na przykład panel boczny przy tylnym hamulcu | Test sprawdza każdą część modelu, a nie wybraną listę |
| Zębatka zdawcza i koła skrzyni wchodziły w obudowę | Obudowa i średnice kół poprawione |

Otwarte:

- **Płynność na prawdziwym telefonie nie była zmierzona.** Chromium w teście rysował bez karty graficznej. Zmierzyłem tylko część liczoną przez procesor: poniżej 3 ms na klatkę na komputerze testowym.
- Kształty są odwzorowane ze zdjęć na oko. Wymiary główne porównuje [MANUALS_COMPARISON.md](MANUALS_COMPARISON.md).
- **Wnętrze silnika to układ typowy**, narysowany z opisów w serwisówkach innych wersji. Kolejność prac jest wzorem, a nie instrukcją dla silnika PD12.
- Sceny pokazują układ typowy dla tego rodzaju zacisku i lagi. Twój może się różnić po przeróbkach.

## Przygotowanie, ustawienia i PDF

| Uwaga | Co zrobiono |
|---|---|
| Praca zaczynała się od pierwszego kroku, a klucze wychodziły w trakcie | Przed każdą pracą jest ekran z narzędziami, śrubami do zmierzenia, chemią i częściami |
| W kilku pracach animacja używała narzędzia, którego nie było na liście | Lista uzupełniona, test porównuje ją z animacją |
| Brakowało rozmiarów kluczy | Żadna z instrukcji ich nie podaje. Aplikacja pokazuje na modelu, jak zmierzyć każdą z 71 śrub, i zapamiętuje wynik |
| Strzałka w PDF pokazywała dokręcanie przy odpinaniu akumulatora | Kierunek bierze się teraz z ruchu śruby. Dwa testy pilnują zgodności |
| Śruba widziana od spodu kręci się na obrazku w drugą stronę | Podpis mówi, skąd patrzeć: „od spodu” albo „od strony łba” |
| Krótkie odkręcanie nie trafiało na obrazki | Każde odkręcanie i dokręcanie ma obrazek, pilnuje tego test |
| Drugi eksport zaraz po pierwszym dawał ciemne, ściśnięte obrazki | Dokumenty powstają po kolei |

Otwarte:

- Łby śrub na modelu są typowe. Na motocyklu mogą być inne, dlatego przy wpisywaniu rozmiaru można zmienić rodzaj łba.
- Udostępnianie i drukowanie PDF z telefonu zależy od systemu. Sprawdzone jest zapisanie pliku w Chromium, na prawdziwym telefonie nie.

## Co było uruchomione

- `npm test` (98 testów), `npm run typecheck`, `npm run build`
- Wszystkie 37 prac z zakładki Serwis w symulatorze od pierwszego do ostatniego kroku, razem z listą do pracy i pytaniami. Dziewięć podstawowych prac tak samo, przy poprzedniej wersji
- 374 scen obejrzanych na zrzutach
- Dotknięcie części w garażu, zakładanie dodatków i zapis po odświeżeniu
- Wszystkie ekrany przy szerokości 320 px: nic nie wystaje, przyciski mają co najmniej 44 px
- Start bez sieci razem z modelem 3D i eksportem PDF
- Eksport PDF wszystkich 46 prac, strony obejrzane. Bez WebGL powstaje instrukcja tekstowa
- Zmierzony rozmiar przechodzi na listę narzędzi, do licznika w Ustawieniach i do PDF
- Ustawienie kamery przy mierzeniu każdej z 71 śrub
- Brak rysowania w spoczynku i na innych zakładkach

Wcześniej, na wersji bez 3D: przejście listy do pracy przy motocyklu, blokada klocków przy cieknącej ladze, notatka dla mechanika, eksport i import, przełączenie na bęben. Logikę tych blokad sprawdzają nadal testy.
