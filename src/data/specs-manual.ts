import type { Component } from '../types';

export const OWN = (p: string) => `instrukcja SB125Ni (seria PU12EA-EU), str. ${p}`;
export const S250 = (p: string) => `serwisówka Wolf SB 250 Ni (PD25A1), str. ${p}`;
export const PA = (p: string) => `serwisówka PA12B, str. ${p}`;

/** Wartości do prac z zakładki Serwis. Wszystkie są tropami z innych wersji Wolfa: kgf·m × 9,81 = Nm. */
export interface ManualRow { id: string; component: Component; label: string; unit: string; text: string; from: string; how?: string; leads?: string[] }
const e = 'engine' as const;
const OTHER = 'SB 250 Ni ma większy silnik chłodzony cieczą, a PA12B jest gaźnikowy. Twój jest inny niż oba.';
const BOLT = 'Zmierz średnicę gwintu śruby i porównaj z ogólną tabelą.';

export const MANUAL_ROWS: ManualRow[] = [
  // Silnik z zewnątrz
  { id: 'plug_type', component: e, label: 'Typ świecy (spark plug)', unit: '', text: 'DR7EA', from: OWN('30'), how: 'Napis na porcelanie świecy, którą wykręcisz. Porównaj też długość gwintu.', leads: ['SB 250 Ni str. 2-6 podaje CR8E. To inny gwint.'] },
  { id: 'plug_gap', component: e, label: 'Przerwa elektrod świecy (spark plug gap)', unit: 'mm', text: '0,6–0,7 mm', from: OWN('25'), leads: ['SB 250 Ni str. 2-6: 0,7–0,8 mm.'] },
  { id: 'torque_plug', component: e, label: 'Moment: świeca (spark plug)', unit: 'Nm', text: '10–12 Nm (1,0–1,2 kgf·m), gwint M10', from: `${S250('1-10')} i ${PA('1-11')}`, how: 'Bez klucza: instrukcja SB125Ni str. 25 każe wkręcić palcami do oporu i dociągnąć o pół do trzech czwartych obrotu.', leads: ['Świeca DR7EA z instrukcji ma gwint M12, więc ten moment może być za mały.'] },
  { id: 'valve_clearance', component: e, label: 'Luz zaworowy na zimno (valve clearance)', unit: 'mm', text: 'źródła są sprzeczne: dolot 0,10 i wydech 0,15 mm albo oba 0,05 mm', from: `${S250('2-7')} i ${PA('2-8')}`, how: 'Zapytaj serwis SYM o luz dla kodu z tabliczki. Do tego czasu tylko zmierz i zapisz.', leads: ['SB 250 Ni str. 2-7: dolot 0,10 ± 0,02 mm, wydech 0,15 ± 0,02 mm, silnik poniżej 35 °C.', 'PA12B str. 2-8: dolot i wydech 0,05 ± 0,02 mm.', OTHER] },
  { id: 'torque_tappet', component: e, label: 'Moment: nakrętka śruby regulacyjnej zaworu (tappet nut)', unit: 'Nm', text: '7–11 Nm (0,7–1,1 kgf·m), gwint M5', from: `${S250('1-10')} i ${PA('1-11')}` },
  { id: 'torque_head_cover', component: e, label: 'Moment: pokrywa zaworów (head cover)', unit: 'Nm', text: '8–12 Nm (0,8–1,2 kgf·m), śruby M6', from: S250('1-10'), how: BOLT, leads: ['PA12B ma dwa duże korki M30: 13–17 Nm.'] },
  { id: 'compression', component: e, label: 'Kompresja (compression)', unit: 'bar', text: '10–14 kgf/cm², czyli około 10–14 bar', from: S250('2-4'), leads: ['PA12B str. 2-11: 11–13 kgf/cm².', 'Ciepły silnik, przepustnica całkiem otwarta.'] },
  { id: 'fuel_unit', component: e, label: 'Opór czujnika paliwa (fuel unit)', unit: 'Ω', text: 'pusty 97,5–107,5 Ω, pełny 4–10 Ω', from: PA('13-26') },
  { id: 'fuel_pressure', component: e, label: 'Ciśnienie paliwa (fuel pressure)', unit: 'kPa', text: '294 ± 6 kPa na wolnych obrotach', from: S250('3-25'), leads: ['Po samym włączeniu zapłonu 250 kPa (SB 250 Ni str. 3-45).'] },
  { id: 'injector_ohm', component: e, label: 'Opór wtryskiwacza (injector)', unit: 'Ω', text: '10,0–11,0 Ω', from: S250('3-26') },
  { id: 'idle_speed', component: e, label: 'Wolne obroty (idle speed)', unit: 'obr./min', text: '1300–1500 obr./min', from: OWN('30') },
  { id: 'fault_codes', component: e, label: 'Lista kodów usterek (fault codes)', unit: '', text: 'pełna lista jest poniżej, w tropach', from: S250('3-41 do 3-43'), how: 'Zapis „1,2” to jeden długi i dwa krótkie błyski. Numery w Twojej wersji mogą być inne, więc potwierdź je testerem.', leads: [
    '0,6 czujnik położenia przepustnicy (TPS)', '0,9 czujnik podciśnienia (MAP)', '1,2 czujnik temperatury silnika', '1,3 czujnik temperatury powietrza', '1,5 czujnik przewrócenia', '1,7 sonda tlenowa (O2)',
    '3,3 wtryskiwacz', '3,7 cewka zapłonowa', '4,1 pompa paliwa', '4,3 przekaźnik wentylatora, tylko w wersji chłodzonej cieczą', '4,5 grzałka sondy', '4,9 silniczek wolnych obrotów (ISC)', '5,4 zawór powietrza dodatkowego', '6,6 czujnik wału (CPS)', '6,8 przewody czujnika podciśnienia', 'Lampka wcale się nie zapala: komputer wtrysku lub jego pamięć'] },

  // Elektryka
  { id: 'battery_voltage', component: e, label: 'Napięcie naładowanego akumulatora (battery voltage)', unit: 'V', text: '13,0–13,2 V, doładuj poniżej 12,6 V', from: S250('14-3'), how: 'Ulotka producenta Twojego akumulatora.', leads: ['Podczas kręcenia rozrusznikiem powyżej 10 V (SB 250 Ni str. 3-45).'] },
  { id: 'battery_leak', component: e, label: 'Upływ prądu przy wyłączonym zapłonie (leak current)', unit: 'mA', text: 'poniżej 10 mA', from: S250('14-6'), leads: ['PA12B str. 13-8: poniżej 1 mA. Alarm lub zegar podnosi wynik.'] },
  { id: 'charging_voltage', component: e, label: 'Napięcie ładowania (charging voltage)', unit: 'V', text: '14,0–15,0 V przy 2100 obr./min', from: S250('14-8') },
  { id: 'fuse_rating', component: e, label: 'Bezpiecznik główny (fuse)', unit: 'A', text: '15 A, dwie sztuki', from: OWN('30'), how: 'Liczba na bezpieczniku i na pokrywce pudełka.' },
  { id: 'bulb_head', component: e, label: 'Żarówka reflektora (headlight bulb)', unit: '', text: '12 V 60/55 W, światła pozycyjne 12 V 5 W', from: OWN('30'), how: 'Napis na cokole starej żarówki.' },
  { id: 'bulb_wink', component: e, label: 'Żarówka kierunkowskazu (winker bulb)', unit: '', text: '12 V 10 W', from: OWN('30'), how: 'Napis na starej żarówce. Po przeróbce mogą być tam diody.' },
  { id: 'coil_primary', component: e, label: 'Cewka, opór pierwotny (primary coil)', unit: 'Ω', text: '2,4–3,2 Ω', from: S250('14-3') },
  { id: 'coil_secondary', component: e, label: 'Cewka, opór wtórny (secondary coil)', unit: 'kΩ', text: '7,2–10,8 kΩ bez fajki, około 14 kΩ z fajką', from: S250('14-3') },
  { id: 'cps_ohm', component: e, label: 'Czujnik położenia wału, opór (CPS)', unit: 'Ω', text: '96–144 Ω', from: S250('14-3') },
  { id: 'stator_ohm', component: e, label: 'Uzwojenie alternatora, opór między fazami (stator)', unit: 'Ω', text: '0,34–0,50 Ω', from: S250('5-4'), leads: ['Tak mały opór psują same sondy. Zetknij je najpierw ze sobą i odejmij ten wynik.'] },

  // Sterowanie
  { id: 'stop_switch', component: 'rearBrake', label: 'Pedał: kiedy zapala się światło stopu (rear stop switch)', unit: 'mm', text: 'po około 20 mm ruchu pedału', from: S250('2-13') },
  { id: 'torque_handlebar', component: 'fork', label: 'Moment: obejmy kierownicy (handlebar bolts)', unit: 'Nm', text: 'źródła są sprzeczne: 10–14 Nm albo 29–34 Nm', from: `${S250('1-11 i 12-5')} oraz ${PA('1-12 i 11-10')}`, how: BOLT, leads: ['SB 250 Ni str. 1-11: 10–14 Nm (śruby M8). Ta sama serwisówka na str. 12-5: 29–34 Nm.', 'Ogólna tabela dla M8: 18–25 Nm.'] },
  { id: 'torque_cone_race', component: 'fork', label: 'Docisk łożysk główki ramy (cone race)', unit: 'Nm', text: '1,5–2,5 Nm, czyli bardzo lekko', from: S250('1-11 i 12-13'), leads: ['Metoda: dokręć do kontaktu, cofnij o pół obrotu, dociągnij o ćwierć do trzech ósmych obrotu.', 'PA12B str. 1-12 podaje dużo większą wartość. Rozstrzyga swobodny skręt bez luzu.'] },
  { id: 'torque_stem_nut', component: 'fork', label: 'Moment: środkowa nakrętka górnej półki (stem nut)', unit: 'Nm', text: '59–78 Nm (6,0–8,0 kgf·m), gwint M22', from: S250('1-11'), leads: ['PA12B str. 1-12 podaje mniej: 10–20 Nm.'] },

  // Podwozie
  { id: 'axle_runout', component: 'frontWheel', label: 'Bicie osi koła, najwyżej (axle run-out)', unit: 'mm', text: '0,2 mm', from: `${S250('12-2')} i ${PA('11-2')}` },
  { id: 'rim_runout', component: 'frontWheel', label: 'Bicie felgi, najwyżej (rim run-out)', unit: 'mm', text: '2,0 mm', from: `${S250('12-2')} i ${PA('11-2')}` },
  { id: 'chain_size', component: 'rearBrake', label: 'Rozmiar łańcucha i liczba zębów (drive chain)', unit: '', text: 'policz na motocyklu', from: 'żadna z trzech instrukcji nie podaje rozmiaru łańcucha ani liczby zębów', how: 'Rozmiar jest wybity na blaszkach łańcucha. Zęby policz na obu zębatkach.' },
  { id: 'torque_sprocket_front', component: 'rearBrake', label: 'Moment: płytka przedniej zębatki (front sprocket plate)', unit: 'Nm', text: '8–12 Nm (0,8–1,2 kgf·m), śruby M6', from: S250('1-10') },
  { id: 'torque_sprocket_rear', component: 'rearBrake', label: 'Moment: nakrętki tylnej zębatki (rear sprocket nuts)', unit: 'Nm', text: '26–29 Nm (2,7–3,0 kgf·m), gwint M8', from: S250('1-11') },
  { id: 'torque_shock', component: 'rearBrake', label: 'Moment: śruby amortyzatora (rear shock bolts)', unit: 'Nm', text: '34–44 Nm (3,5–4,5 kgf·m), gwint M10', from: S250('1-11'), leads: ['PA12B str. 12-13: 29–33 Nm.'] },
  { id: 'torque_swingarm', component: 'rearBrake', label: 'Moment: nakrętka osi wahacza (swingarm pivot nut)', unit: 'Nm', text: 'źródła są sprzeczne: 98–118 Nm albo 34–49 Nm', from: `${S250('13-11')} oraz ${PA('12-16')}`, leads: ['SB 250 Ni ma inną ramę i oś. Zmierz gwint i zapytaj serwis SYM.'] },
  { id: 'torque_exhaust_nut', component: e, label: 'Moment: nakrętki wydechu przy głowicy (exhaust nuts)', unit: 'Nm', text: '10–12 Nm (1,0–1,2 kgf·m), gwint M8', from: `${S250('1-11')} i ${PA('1-11')}` },
  { id: 'torque_exhaust_bolt', component: e, label: 'Moment: mocowanie tłumika (muffler bolts)', unit: 'Nm', text: '31–37 Nm (3,2–3,8 kgf·m)', from: `${S250('1-11')} i ${PA('1-11')}`, leads: ['Dotyczy fabrycznego wydechu. Twój jest inny, więc pierwszeństwo ma instrukcja jego producenta.'] },
  { id: 'torque_m6', component: 'frontWheel', label: 'Moment ogólny: zwykła śruba M6', unit: 'Nm', text: '8–12 Nm (0,8–1,2 kgf·m)', from: `${S250('1-11')} i ${PA('1-11')}`, how: 'Zmierz średnicę gwintu. Tabela jest dla śrub bez osobnej wartości.' },
  { id: 'torque_m8', component: 'frontWheel', label: 'Moment ogólny: zwykła śruba M8', unit: 'Nm', text: '18–25 Nm (1,8–2,5 kgf·m)', from: `${S250('1-11')} i ${PA('1-11')}`, how: 'Zmierz średnicę gwintu. Tabela jest dla śrub bez osobnej wartości.', leads: ['M10: 29–39 Nm, M12: 49–59 Nm.'] },
  { id: 'torque_engine_mount', component: e, label: 'Momenty: śruby mocujące silnik (engine mounts)', unit: 'Nm', text: 'górna 24–29 Nm, przednia 29–39 Nm, tylna 44–54 Nm', from: S250('1-11 i 6-7'), leads: ['Gwinty: górna i przednia M8, tylna M10.'] },

  // Hamulce
  { id: 'disc_runout', component: 'frontBrake', label: 'Bicie tarczy, najwyżej (disc run-out)', unit: 'mm', text: '0,30 mm', from: `${S250('11-3')} i ${PA('10-3')}` },
  { id: 'torque_disc', component: 'frontBrake', label: 'Moment: śruby tarczy (brake disc bolts)', unit: 'Nm', text: 'źródła są sprzeczne: 14–16 Nm albo 36–44 Nm', from: `${S250('1-11 i 12-8')} oraz ${PA('1-12 i 11-13')}`, how: 'Zmierz gwint i zapytaj serwis SYM albo producenta tarczy.', leads: ['Tabele momentów w obu serwisówkach: 36–42 i 39–44 Nm.', 'Opis montażu w obu: 14–16 Nm.', 'Tylna tarcza, SB 250 Ni str. 1-11: 24–29 Nm.'] },
  { id: 'torque_hose_bolt', component: 'frontBrake', label: 'Moment: śruba przewodu hamulcowego (hose bolt)', unit: 'Nm', text: '29–39 Nm (3,0–4,0 kgf·m), gwint M10', from: S250('1-11'), leads: ['PA12B str. 10-7: 32–36 Nm. Zawsze dwie nowe podkładki.'] },
  { id: 'master_bore', component: 'frontBrake', label: 'Średnica pompy hamulcowej (master cylinder)', unit: 'mm', text: 'około 12,7 mm', from: `${PA('10-3')}, z wymiarów cylindra`, how: 'Liczba odlana na korpusie pompy.' },
  { id: 'master_limits', component: 'frontBrake', label: 'Pompa hamulcowa, granice zużycia (master cylinder limits)', unit: 'mm', text: 'cylinder najwyżej 12,755 mm, tłoczek co najmniej 11,945 mm', from: PA('10-3 i 10-10'), leads: ['Tych liczb nie zmierzysz suwmiarką. W domu decyduje brak rys i nowy komplet tłoczka.'] },

  // Wnętrze silnika
  { id: 'torque_cover', component: e, label: 'Moment: boczne pokrywy silnika (crankcase covers)', unit: 'Nm', text: '8–12 Nm (0,8–1,2 kgf·m), śruby M6', from: S250('1-10'), leads: ['PA12B str. 1-11, lewa pokrywa: 11–15 Nm.'] },
  { id: 'clutch_spring', component: e, label: 'Sprężyny sprzęgła, długość swobodna (clutch spring)', unit: 'mm', text: 'źródła są sprzeczne: 41,7 mm albo 32,4 mm', from: `${S250('4-6')} oraz ${PA('4-13')}`, how: 'Zmierz wszystkie i porównaj z nową. Zawsze wymieniaj komplet.', leads: [OTHER] },
  { id: 'clutch_friction', component: e, label: 'Tarcza cierna sprzęgła, najmniej (friction disk)', unit: 'mm', text: '2,5 mm', from: `${S250('4-2')} i ${PA('4-3')}` },
  { id: 'clutch_warp', component: e, label: 'Skrzywienie tarczy stalowej, najwyżej (plate warp)', unit: 'mm', text: '0,2 mm', from: `${S250('4-2')} i ${PA('4-3')}` },
  { id: 'torque_clutch_nut', component: e, label: 'Moment: nakrętka kosza sprzęgła (clutch nut)', unit: 'Nm', text: 'źródła są sprzeczne: 83–103 Nm albo 49–59 Nm', from: `${S250('1-10')} oraz ${PA('1-11')}`, how: 'Zmierz gwint wałka. SB 250 Ni ma M16, PA12B ma M14.', leads: ['W PA12B kosz trzyma pierścień osadczy, nie nakrętka.'] },
  { id: 'torque_clutch_lifter', component: e, label: 'Moment: śruby sprężyn sprzęgła (lifter plate)', unit: 'Nm', text: '10–14 Nm (1,0–1,4 kgf·m)', from: S250('1-10') },
  { id: 'oil_pump_limits', component: e, label: 'Pompa oleju, największe luzy (oil pump)', unit: 'mm', text: 'korpus 0,25 mm, między wirnikami 0,20 mm, czoło 0,12 mm', from: S250('4-10'), leads: ['PA12B str. 4-9: 0,35, 0,40 i 0,11 mm.'] },
  { id: 'torque_oil_pump', component: e, label: 'Moment: śruby pompy oleju (oil pump)', unit: 'Nm', text: 'źródła są sprzeczne: 7–11 Nm albo 3–4 Nm', from: `${S250('1-10')} oraz ${PA('1-11 i 4-10')}`, how: BOLT },
  { id: 'torque_stator', component: e, label: 'Moment: śruby stojana (stator bolts)', unit: 'Nm', text: '8–14 Nm (0,8–1,4 kgf·m)', from: S250('1-10') },
  { id: 'starter_clutch_limits', component: e, label: 'Sprzęgło rozrusznika, granice zużycia (starter clutch)', unit: 'mm', text: 'otwór zębatki najwyżej 25,050 mm, bieżnia co najmniej 42,100 mm', from: S250('5-6') },
  { id: 'torque_flywheel', component: e, label: 'Moment: nakrętka koła magnesowego (flywheel nut)', unit: 'Nm', text: 'źródła są sprzeczne: 83–103 Nm albo 49–59 Nm', from: `${S250('1-10')} oraz ${PA('1-11 i 5-8')}`, how: 'Obie serwisówki podają gwint M14, a momenty różne. Tu potrzebna jest wartość dla Twojego kodu silnika.' },
  { id: 'head_warp', component: e, label: 'Krzywizna głowicy i cylindra, najwyżej (warp)', unit: 'mm', text: '0,05 mm', from: `${S250('7-2 i 8-2')} oraz ${PA('7-2 i 8-2')}` },
  { id: 'cam_height', component: e, label: 'Wysokość krzywek, najmniej (cam lobe)', unit: 'mm', text: 'PA12B: dolot 30,800 mm, wydech 30,020 mm', from: PA('7-2'), leads: ['SB 250 Ni str. 7-2: dolot 34,860 mm, wydech 34,725 mm. To inny wałek.', OTHER] },
  { id: 'rocker_limits', component: e, label: 'Dźwigienki i osie, granice zużycia (rocker arm)', unit: 'mm', text: 'otwór najwyżej 12,080 mm, oś co najmniej 11,936 mm', from: S250('7-2') },
  { id: 'valve_stem', component: e, label: 'Trzonek zaworu, najmniej (valve stem)', unit: 'mm', text: 'PA12B: dolot 5,420 mm, wydech 5,400 mm', from: PA('7-2'), leads: ['SB 250 Ni str. 7-2: 4,90 mm. Najpierw zmierz, który trzonek masz.', OTHER] },
  { id: 'valve_spring', component: e, label: 'Sprężyny zaworów, najmniej (valve spring)', unit: 'mm', text: 'PA12B: zewnętrzna 39,7 mm, wewnętrzna 32,5 mm', from: PA('7-8'), leads: ['SB 250 Ni str. 7-2: 35,20 i 36,90 mm.', OTHER] },
  { id: 'torque_head_nut', component: e, label: 'Moment: nakrętki głowicy (cylinder head nuts)', unit: 'Nm', text: 'źródła są sprzeczne: M8 27–29 Nm albo M10 35–39 Nm', from: `${PA('1-11')} oraz ${S250('1-10')}`, how: 'Zmierz gwint szpilki. Dopiero potem potwierdź wartość w serwisie SYM.' },
  { id: 'torque_cam_gear', component: e, label: 'Moment: śruby zębatki wałka rozrządu (cam sprocket)', unit: 'Nm', text: '10–14 Nm (1,0–1,4 kgf·m)', from: S250('1-10'), leads: ['PA12B rozdział 7: 8–12 Nm.'] },
  { id: 'cylinder_limits', component: e, label: 'Cylinder, granice zużycia (cylinder)', unit: 'mm', text: 'PA12B: średnica najwyżej 56,100 mm, owal i stożek 0,05 mm', from: PA('8-2'), leads: ['SB 250 Ni str. 8-2: 71,100 mm.', 'Średnica Twojego cylindra nie jest nigdzie potwierdzona.'] },
  { id: 'piston_limits', component: e, label: 'Tłok i sworzeń, granice zużycia (piston, pin)', unit: 'mm', text: 'PA12B: tłok 55,87 mm, sworzeń 14,85 mm, otwór 15,05 mm, oko korbowodu 15,07 mm', from: PA('8-2'), leads: [OTHER] },
  { id: 'ring_gap', component: e, label: 'Szczelina zamka pierścienia, najwyżej (ring end gap)', unit: 'mm', text: '0,5 mm', from: `${S250('8-2')} i ${PA('8-2')}`, leads: ['SB 250 Ni, drugi pierścień: 0,65 mm.'] },
  { id: 'ring_groove', component: e, label: 'Luz pierścienia w rowku, najwyżej (ring clearance)', unit: 'mm', text: 'górny 0,13 mm, drugi 0,12 mm', from: S250('8-2') },
  { id: 'fork_limits', component: e, label: 'Widełki zmiany biegów, granice zużycia (shift fork)', unit: 'mm', text: 'otwór 12,05 mm, czubek 4,7 mm, oś 11,96 mm', from: PA('9-3') },
  { id: 'crank_limits', component: e, label: 'Wał korbowy, granice zużycia (crankshaft)', unit: 'mm', text: 'luz boczny 0,6 mm, luz pionowy 0,05 mm, bicie 0,10 mm', from: PA('9-3') },
  { id: 'torque_crankcase', component: e, label: 'Moment: śruby karteru (crankcase bolts)', unit: 'Nm', text: '8–12 Nm (0,8–1,2 kgf·m), śruby M6', from: `${S250('1-10')} i ${PA('1-11')}` },
];
