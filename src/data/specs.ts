import type { Component, ModuleId, Origin, Spec, SpecOverride } from '../types';
import { MANUAL_JOBS } from './procedures/manual';
import { MANUAL_ROWS, OWN, PA, S250 } from './specs-manual';

/**
 * Żaden parametr nie jest tu VERIFIED. W ./sources/manuals/ są trzy dokumenty, ale żaden nie jest dla kodu PD12:
 *  - sb125ni_owner.pdf: instrukcja użytkownika SB125Ni, seria PU12EA-EU,
 *  - sb250ni_service.pdf: serwisówka Wolf SB 250 Ni, model PD25A1 (ta sama rodzina oznaczeń co PD),
 *  - pa12b.pdf: serwisówka gaźnikowego PA12B/PA12C z tylnym bębnem.
 * Dlatego ich liczby są tropami (BEST), zawsze z ostrzeżeniem. Porównanie: docs/MANUALS_COMPARISON.md.
 * Zmiana na VERIFIED wymaga sourceRef: plik + strona/sekcja/nr rysunku (pilnuje tego tests/specs.test.ts).
 */
const BEST: Record<string, { text: string; from: string }> = {
  fork_oil_seal_size: { text: 'średnica wewnętrzna 36 mm', from: 'zestaw do Wolfa 125 EFI 2011–2020 u sprzedawcy Pyramid Parts. Inne katalogi podają 35, więc rozstrzyga suwmiarka' },
  fork_oil_capacity_per_leg: { text: '160–180 ml', from: `${S250('12-10')} i ${PA('11-17')}. Tylko do fabrycznej lagi` },
  torque_upper_pinch_bolt: { text: '29–34 Nm (3,0–3,5 kgf·m)', from: `${S250('12-11')} i ${PA('11-18')}` },
  torque_lower_pinch_bolt: { text: '29–34 Nm (3,0–3,5 kgf·m)', from: `${S250('12-11')} i ${PA('11-18')}` },
  torque_front_axle: { text: '59–78 Nm (6,0–8,0 kgf·m), gwint M12', from: `${S250('12-8')} i ${PA('11-2')}` },
  torque_front_caliper_mount: { text: '30–34 Nm (3,1–3,5 kgf·m)', from: `${PA('10-7')}, zacisk podobny do Twojego. W SB 250 Ni jest inny zacisk: 34–44 Nm` },
  torque_front_pad_pin: { text: '15–20 Nm (1,5–2,0 kgf·m)', from: `${PA('10-8')}, śruby prowadzące klocków` },
  front_disc_min_thickness: { text: 'szukaj napisu MIN. TH.', from: 'serwisówki podają 4,5 mm (tarcza 288 mm) i 3,0 mm (tarcza 240 mm), a SB125Ni ma 260 mm. Żadna z tych liczb nie jest pewna' },
  front_pad_min_thickness: { text: 'rowek zużycia na okładzinie', from: `${S250('11-7')} i ${PA('10-7')}: rowek zniknął, klocki do wymiany` },
  rear_pad_min_thickness: { text: 'rowek zużycia na okładzinie', from: `${S250('11-8')}: rowek zniknął, klocki do wymiany` },
  torque_rear_caliper_mount: { text: '30–34 Nm (3,1–3,5 kgf·m)', from: `${S250('11-8')}. Rysunek na str. 11-2 podaje mniej: 24–29 Nm` },
  torque_rear_pad_pin: { text: '15–20 Nm (1,5–2,0 kgf·m)', from: S250('11-8') },
  rear_disc_min_thickness: { text: '3,0 mm (nowa 4,0 mm)', from: `${S250('11-3')}, tarcza 222 mm. Instrukcja SB125Ni też podaje 222 mm` },
  brake_fluid_type: { text: 'DOT 4', from: `baza Louis dla SB125Ni. ${S250('2-10')}: DOT 3 lub DOT 4` },
  torque_front_bleeder: { text: '8–10 Nm (0,8–1,0 kgf·m)', from: `${S250('11-3')} i ${PA('10-3')}` },
  torque_rear_bleeder: { text: '8–10 Nm (0,8–1,0 kgf·m)', from: S250('11-3') },
  chain_slack: { text: '10–20 mm', from: `${OWN('20')}. To samo w obu serwisówkach` },
  torque_rear_axle: { text: '98–118 Nm (10,0–12,0 kgf·m)', from: S250('13-5') },
  engine_oil_grade: { text: 'SAE 10W-30, API SH/CD lub lepszy', from: `${OWN('17')}. Poniżej zera 5W-40. Baza Louis podaje 10W-40` },
  engine_oil_volume: { text: 'ok. 0,8–0,85 l przy wymianie', from: `${OWN('17 i 30')} (dwie strony podają różne liczby). Rozstrzyga okienko w silniku` },
  torque_oil_drain: { text: '34–44 Nm (3,5–4,5 kgf·m), gwint M12', from: `${S250('1-10')} i ${PA('1-11')}` },
  torque_oil_strainer: { text: '13–17 Nm (1,3–1,7 kgf·m)', from: `${S250('1-10')} i ${PA('1-11')}` },
  tyre_pressure_front: { text: '2,0 bar na zimno', from: `${OWN('30')} i baza Louis. Str. 16 tej samej instrukcji podaje 1,75` },
  tyre_pressure_rear: { text: '2,0 bar solo, 2,25 bar we dwoje', from: OWN('30') },
  brake_lever_play: { text: '10–20 mm', from: OWN('18') },
  brake_pedal_play: { text: '20–30 mm', from: OWN('18') },
  clutch_lever_play: { text: '10–20 mm', from: OWN('19') },
  throttle_play: { text: '2–6 mm', from: OWN('19') },
  battery_type: { text: 'YTX9-BS, 9 Ah', from: OWN('30') },
  tread_min: { text: 'przód 1,5 mm, tył 2,0 mm', from: S250('2-11') },
};
const componentOf = (id: string, modules: ModuleId[]): Component =>
  id === 'torque_front_axle' || id === 'tyre_pressure_front' || id === 'tread_min' ? 'frontWheel'
    : id.startsWith('torque_front_caliper') || modules.includes('pads_front') || modules.includes('fluid_front') || id === 'brake_lever_play' ? 'frontBrake'
      : modules.includes('pads_rear') || modules.includes('fluid_rear') || modules.includes('chain') || id === 'tyre_pressure_rear' || id === 'brake_pedal_play' ? 'rearBrake'
        : modules.includes('oil') || modules.includes('winter') ? 'engine' : 'fork';

const spec = (
  id: string,
  modules: ModuleId[],
  label: string,
  unit: string,
  modelApplicability: string,
  howToConfirm: string,
  knownLeads: string[] = [],
  value: string | null = null,
): Spec => ({ id, component: componentOf(id, modules), modules, label, unit, modelApplicability, howToConfirm, knownLeads, value, best: BEST[id] ?? null, status: 'UNVERIFIED', sourceRef: null });

const MANUAL = 'Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.';
const NAMEPLATE = 'VERIFY_AGAINST_NAMEPLATE_CODE';
const PDF = 'VERIFY_IN_PDF';
const CONFLICT = 'CONFLICT_ACROSS_VARIANTS';
const byManual = (page: string) => `Bez warsztatu: zapytaj mailem lub telefonicznie serwis SYM, podając kod z tabliczki znamionowej. Albo znajdź serwisówkę z tym kodem (w ManualsLib rozdział: ${page}).`;
const BOLTS = 'Ogólna tabela śrub SYM (SB 250 Ni str. 1-11): M6 8–12 Nm, M8 18–25 Nm, M10 29–39 Nm, M12 49–59 Nm. Liczy się średnica gwintu, nie rozmiar klucza.';

const ASK = 'Zapytaj serwis SYM, podając kod z tabliczki znamionowej, albo znajdź serwisówkę z tym kodem.';

const BASIC: Spec[] = [
  // Moduł 1 — lagi
  spec('fork_oil_seal_size', ['forks'], 'Wymiar uszczelniacza olejowego lagi (oil seal)', 'mm', CONFLICT,
    'Odczytaj nadruk na starym uszczelniaczu i zmierz suwmiarką chromowaną rurę.', [
      'Ariete ARI049: 35×48×8/9,5 mm (TCY) — niepotwierdzone na Twojej ladze.',
      'Pyramid Parts FDK155068: średnica wewnętrzna 36 mm, Wolf 125 EFI 2011–2020 (jeden sprzedawca).',
      'PUŁAPKA: AUTODOC pokazuje też Ariete ARI034 — 41,7×55×8/10,5 mm, do Maico!',
      'OEM Wolf 125 EFI 2011–2014 (w katalogu z tylną tarczą): 91255-B9A-000, zastąpiony przez 91255-BAA-000. Katalog nie podaje wymiaru.',
      'OEM wersja gaźnikowa 2011–2013, SBN 2014: 51403-BBA-000 — 36×48×11 mm. To inna laga.',
    ]),
  spec('fork_dust_seal_oem', ['forks'], 'Pierścień przeciwpyłowy lagi (dust seal)', 'nr OEM', CONFLICT,
    'Schemat OEM lagi dla kodu z tabliczki albo porównanie ze starym pierścieniem.', [
      'OEM Wolf 125 EFI 2011–2014: 91256-BAA-000, zastąpiony przez 91256-L3A-000.',
      'OEM wersja gaźnikowa: 51402-BBA-000.',
    ]),
  spec('fork_oil_capacity_per_leg', ['forks'], 'Ilość oleju w jednej ladze (fork oil capacity)', 'ml', NAMEPLATE,
    byManual('Front Fork, str. 170'), [MANUAL, 'Ilość zlanego starego oleju to tylko kontrola krzyżowa — wyciek i resztki ją zaniżają.']),
  spec('fork_oil_air_gap', ['forks'], 'Poduszka powietrzna / poziom oleju (air gap)', 'mm', NAMEPLATE,
    'Zmierz poziom w ladze, która nie cieknie, zanim zlejesz olej. Druga ma być taka sama.', ['Żadna z serwisówek SYM nie podaje poziomu, tylko ilość.']),
  spec('fork_oil_viscosity', ['forks'], 'Lepkość oleju do lag (fork oil grade)', 'SAE/W', NAMEPLATE,
    'Etykieta oleju, którym zalano lagi ostatnio, albo serwis SYM po kodzie z tabliczki.', ['Serwisówki SYM podają tylko nazwę „Bramax Cushion Oil”, bez lepkości.']),
  spec('torque_fork_top_cap', ['forks'], 'Moment: górny korek lagi (fork cap)', 'Nm', PDF,
    byManual('Torque Values, str. 16'), [MANUAL, 'Serwisówki SB 250 Ni i PA12B nie podają momentu korka.']),
  spec('torque_fork_bottom_damper_bolt', ['forks'], 'Moment: dolna śruba imbusowa tłumika (socket bolt)', 'Nm', PDF,
    byManual('Front Fork, str. 170'), [MANUAL]),
  spec('torque_upper_pinch_bolt', ['forks'], 'Moment: śruba zaciskowa górnej półki (upper pinch bolt)', 'Nm', PDF,
    byManual('Torque Values, str. 16; Steering Stem, str. 175'), [MANUAL, 'Górna i dolna półka często mają różne momenty — sprawdź każdą osobno.']),
  spec('torque_lower_pinch_bolt', ['forks'], 'Moment: śruba zaciskowa dolnej półki (lower pinch bolt)', 'Nm', PDF,
    byManual('Torque Values, str. 16; Steering Stem, str. 175'), [MANUAL]),
  spec('torque_front_axle', ['forks'], 'Moment: oś przedniego koła (front axle nut)', 'Nm', PDF,
    byManual('Torque Values, str. 16; Front Wheel, str. 166'), [MANUAL]),
  spec('torque_front_fender', ['forks'], 'Moment: śruby przedniego błotnika (front fender bolts)', 'Nm', PDF,
    byManual('Torque Values, str. 16'), [BOLTS]),

  // Moduł 2 — klocki przód
  spec('front_brake_pads_code', ['pads_front'], 'Klocki PRZÓD, prawy zacisk (front brake pads)', 'nr części', CONFLICT,
    'Porównaj kształt i wymiary ze zdjętym klockiem — odrysuj go na kartce z linijką.', [
      'OEM Wolf 125 EFI: 43108-HMA-000-A, zastąpiony przez 43108-L1A-000-A. Katalog nazywa go „rear”, choć leży na schemacie przy przednim zacisku.',
      'OEM zacisk 45100-B9A-000 jest ten sam w EFI, gaźnikowej i SB125Ni 2018.',
      'TRW MCB800 / MCB800SRM: 93,6×35,8×10,1 mm (dla SB12N 11–16).',
      'Brembo 07040 / 07040XS: wys. 35,8, gr. 10,1 mm.',
      'EBC SFA427 / SFA427HH: 94×36,1×10,3 mm.',
      'Ferodo FDB2226EF (listowane dla SB125Ni 2011).',
      'EBC FA179 (listowane dla Wolf SB125 11–15) — inny kształt!',
    ]),
  spec('front_pad_min_thickness', ['pads_front'], 'Minimalna grubość okładziny, przód (pad wear limit)', 'mm', PDF,
    'Rowek/znacznik zużycia na klocku, ulotka producenta klocków lub serwisówka.'),
  spec('torque_front_caliper_mount', ['forks', 'pads_front'], 'Moment: śruby mocujące przedni zacisk (caliper mount bolts)', 'Nm', PDF,
    byManual('Brake Caliper, str. 148'), [MANUAL]),
  spec('torque_front_pad_pin', ['pads_front'], 'Moment: pin klocków, przód (pad pin)', 'Nm', PDF,
    byManual('Brake Caliper, str. 148'), [MANUAL]),
  spec('front_disc_min_thickness', ['pads_front'], 'Minimalna grubość przedniej tarczy (MIN. TH.)', 'mm', 'VERIFY_STAMP_AND_PDF',
    'Odczytaj MIN. TH. wybite na tarczy.', ['ManualsLib: Brake Disk, str. 150.']),

  // Moduł 2B — klocki tył
  spec('rear_brake_pads_code', ['pads_rear'], 'Klocki TYŁ (rear brake pads)', 'nr części', 'VERIFY_REAR_DISC_IN_DAYLIGHT',
    'Najpierw potwierdź tarczę w dzień, potem porównaj klocek ze starym.', [
      'OEM Wolf 125 EFI: 43108-B7A-000-A, zastąpiony przez 43108-BAA-000-A.',
      'Brembo 07GR5209: 94/73×47×8,7–10,7 mm.',
      'TRW MCB760 / MCB760SI: 94/73×47×8,7–10,7 mm.',
    ]),
  spec('rear_pad_min_thickness', ['pads_rear'], 'Minimalna grubość okładziny, tył (pad wear limit)', 'mm', PDF,
    'Rowek/znacznik zużycia na klocku lub ulotka producenta klocków.'),
  spec('torque_rear_caliper_mount', ['pads_rear'], 'Moment: śruby mocujące tylny zacisk (caliper mount bolts)', 'Nm', PDF,
    'Serwisówka dla wersji z tylną tarczą.', ['Starsza serwisówka PA12B opisuje z tyłu głównie bęben.']),
  spec('torque_rear_pad_pin', ['pads_rear'], 'Moment: pin klocków, tył (pad pin)', 'Nm', PDF,
    'Serwisówka dla wersji z tylną tarczą.'),
  spec('rear_disc_min_thickness', ['pads_rear'], 'Minimalna grubość tylnej tarczy (MIN. TH.)', 'mm', 'VERIFY_STAMP',
    'Odczytaj MIN. TH. wybite na tarczy.'),

  // Moduł 3 — płyn
  spec('brake_fluid_type', ['fluid_front', 'fluid_rear'], 'Klasa płynu hamulcowego (brake fluid)', '', 'COMMON_VERIFY_CAP',
    'Przeczytaj napis na wieczku zbiorniczka — przód i tył osobno.', ['Powszechnie DOT 4 w modelach Wolf 125.'], 'DOT 4'),
  spec('torque_front_bleeder', ['fluid_front'], 'Moment: odpowietrznik, przód (bleeder valve)', 'Nm', PDF,
    byManual('Brake Caliper, str. 148'), ['Delikatny gwint — tylko klucz oczkowy 6-kątny i wyczucie.']),
  spec('torque_rear_bleeder', ['fluid_rear'], 'Moment: odpowietrznik, tył (bleeder valve)', 'Nm', PDF,
    'Serwisówka dla wersji z tylną tarczą.', ['Delikatny gwint — tylko klucz oczkowy 6-kątny i wyczucie.']),

  // Pielęgnacja: łańcuch
  spec('chain_slack', ['chain'], 'Luz łańcucha (chain slack)', 'mm', PDF,
    'Naklejka na wahaczu albo instrukcja z kodem z tabliczki.', ['Mierz w najciaśniejszym miejscu, bo łańcuch zużywa się nierówno.']),
  spec('torque_rear_axle', ['chain'], 'Moment: nakrętka tylnej osi (rear axle nut)', 'Nm', PDF,
    byManual('Rear Wheel, str. 179'), ['PA12B str. 1-12: 108–127 Nm, ale tam jest oś M16 i bęben. SB 250 Ni ma M14.', 'Napinacze po regulacji: SB 250 Ni i PA12B, 39–49 Nm dla nakrętki tulei, której u Ciebie może nie być.']),

  // Pielęgnacja: olej silnikowy
  spec('engine_oil_grade', ['oil'], 'Olej silnikowy (engine oil)', '', PDF,
    'Instrukcja użytkownika. Kup olej motocyklowy do mokrego sprzęgła (oznaczenie JASO MA).', ['Baza Louis dla SB125Ni od 2011: 10W-40, API SJ.', 'Serwisówki PA12B i SB 250 Ni: 10W-30.']),
  spec('engine_oil_volume', ['oil'], 'Ilość oleju przy wymianie (oil capacity)', 'l', CONFLICT,
    'Wlej mniej, niż podaje trop, i dolewaj do górnej kreski w okienku.', ['Instrukcja SB125Ni str. 17: całość 0,9 l, wymiana 0,8 l. Str. 30: całość 1,0 l, wymiana 0,85 l.', 'Baza Louis: co najmniej 1,0 l z filtrem.', 'PA12B: 1,0 l przy wymianie, inny silnik.']),
  spec('torque_oil_drain', ['oil'], 'Moment: śruba spustowa oleju (drain bolt)', 'Nm', PDF,
    byManual('Torque Values, str. 16'), ['Gwint w aluminium. Nowa podkładka uszczelnia, nie siła.']),
  spec('torque_oil_strainer', ['oil'], 'Moment: korek sitka oleju (strainer cap)', 'Nm', PDF,
    byManual('Torque Values, str. 16'), ['Duży korek, mały moment. Uszczelnia o-ring.']),

  // Pielęgnacja: zimowanie i wiosna
  spec('tyre_pressure_front', ['winter'], 'Ciśnienie, przednia opona (front tyre pressure)', 'bar', PDF,
    'Naklejka na wahaczu lub osłonie łańcucha. Mierz na zimnej oponie.', ['Instrukcja podaje kg/cm². 1 kg/cm² to około 0,98 bar.']),
  spec('tyre_pressure_rear', ['winter'], 'Ciśnienie, tylna opona (rear tyre pressure)', 'bar', PDF,
    'Naklejka na wahaczu lub osłonie łańcucha. Mierz na zimnej oponie.', ['Baza Louis: 2,0 bar, z obciążeniem 2,4 bar.']),
  spec('tread_min', ['winter'], 'Najmniejszy bieżnik (tread depth)', 'mm', PDF,
    'Znacznik zużycia TWI na boku opony.'),
  spec('brake_lever_play', ['winter'], 'Jałowy skok klamki hamulca (front brake free play)', 'mm', PDF,
    'Instrukcja z kodem z tabliczki.'),
  spec('brake_pedal_play', ['winter'], 'Jałowy skok pedału hamulca (rear brake free play)', 'mm', PDF,
    'Instrukcja z kodem z tabliczki.'),
  spec('clutch_lever_play', ['winter'], 'Jałowy skok klamki sprzęgła (clutch free play)', 'mm', PDF,
    'Instrukcja z kodem z tabliczki.', ['SB 250 Ni str. 2-12 i instrukcja SB125Ni podają to samo.']),
  spec('throttle_play', ['winter'], 'Luz manetki gazu (throttle free play)', 'mm', PDF,
    'Instrukcja z kodem z tabliczki.', ['SB 250 Ni str. 2-6 podaje to samo.']),
  spec('battery_type', ['winter'], 'Akumulator (battery)', '', PDF,
    'Napis na akumulatorze, który jest w motocyklu.', ['SB 250 Ni ma inny: GT12A-BS.']),
];

const usedBy = (id: string): ModuleId[] => MANUAL_JOBS.filter((m) => m.steps.some((x) => x.specs?.includes(id))).map((m) => m.id);
/** Wartości z zakładki Serwis. Listę prac dopisują same kroki, w których wartość jest potrzebna. */
export const SPECS: Spec[] = [
  ...BASIC.map((s) => ({ ...s, modules: [...s.modules, ...usedBy(s.id)] })),
  ...MANUAL_ROWS.map(({ id, component, label, unit, text, from, how, leads }): Spec => ({
    id, component, modules: usedBy(id), label, unit, modelApplicability: leads ? CONFLICT : PDF, howToConfirm: how ?? ASK, knownLeads: leads ?? [], value: null, best: { text, from }, status: 'UNVERIFIED', sourceRef: null,
  })),
];

export const SPEC_BY_ID: Record<string, Spec> = Object.fromEntries(SPECS.map((s) => [s.id, s]));

export const UNVERIFIED_LABEL = 'DO ZWERYFIKOWANIA';

export interface ResolvedSpec {
  spec: Spec;
  value: string | null;
  status: SpecStatusResolved;
  source: string | null;
  text: string;
  /** null tylko wtedy, gdy wartość jest potwierdzona. */
  warning: string | null;
}
type SpecStatusResolved = Spec['status'];

/** Jedyna droga, którą UI dostaje wartość techniczną. UNVERIFIED zawsze niesie ostrzeżenie. */
export function resolveSpec(
  id: string, overrides: Record<string, SpecOverride>, origin?: Record<Component, Origin>, base: Record<string, Spec> = SPEC_BY_ID,
): ResolvedSpec {
  const s = base[id];
  if (!s) throw new Error(`Nieznany parametr: ${id}`);
  const o = overrides[id];
  if (o && o.value.trim() && o.source.trim()) {
    return { spec: s, value: o.value, status: 'USER_MEASURED', source: o.source, text: withUnit(o.value, s.unit), warning: null };
  }
  // Serwisówka Wolfa nic nie mówi o części przełożonej z innego motocykla.
  if (s.status === 'VERIFIED' && s.value && s.sourceRef && origin?.[s.component] !== 'changed') {
    return { spec: s, value: s.value, status: 'VERIFIED', source: s.sourceRef, text: withUnit(s.value, s.unit), warning: null };
  }
  return {
    spec: s, value: s.value, status: 'UNVERIFIED', source: null,
    text: s.value ? withUnit(s.value, s.unit) : 'brak danych', warning: UNVERIFIED_LABEL,
  };
}

const withUnit = (v: string, unit: string) => (unit && !unit.startsWith('nr') ? `${v} ${unit}` : v);
export const isConfirmed = (id: string, overrides: Record<string, SpecOverride>, origin?: Record<Component, Origin>) =>
  resolveSpec(id, overrides, origin).status !== 'UNVERIFIED';

export const COMPONENT_LABELS: Record<Component, string> = {
  fork: 'Lagi i półki', frontWheel: 'Przednie koło i oś', frontBrake: 'Przedni zacisk, tarcza, pompa',
  rearBrake: 'Tylne koło i hamulec', engine: 'Silnik i zasilanie',
};
