import type { Component, ModuleId, Origin, Spec, SpecOverride } from '../types';

/**
 * Żaden parametr nie jest tu VERIFIED, bo w ./sources/ nie ma jeszcze serwisówki ani schematów OEM,
 * a kod modelu z tabliczki jest nieznany. Numery z katalogu OemMotorParts: docs/OEM_PARTS_COMPARISON.md.
 * Zmiana na VERIFIED wymaga sourceRef: plik + strona/sekcja/nr rysunku (pilnuje tego tests/specs.test.ts).
 */
const componentOf = (id: string, modules: ModuleId[]): Component =>
  id === 'torque_front_axle' ? 'frontWheel'
    : id.startsWith('torque_front_caliper') || modules.includes('pads_front') || modules.includes('fluid_front') ? 'frontBrake'
      : modules.includes('pads_rear') || modules.includes('fluid_rear') ? 'rearBrake' : 'fork';

const spec = (
  id: string,
  modules: ModuleId[],
  label: string,
  unit: string,
  modelApplicability: string,
  howToConfirm: string,
  knownLeads: string[] = [],
  value: string | null = null,
): Spec => ({ id, component: componentOf(id, modules), modules, label, unit, modelApplicability, howToConfirm, knownLeads, value, status: 'UNVERIFIED', sourceRef: null });

const MANUAL = 'Serwisówka 231 str. z ManualsLib dotyczy starszej wersji gaźnikowej — to tylko trop.';
const NAMEPLATE = 'VERIFY_AGAINST_NAMEPLATE_CODE';
const PDF = 'VERIFY_IN_PDF';
const CONFLICT = 'CONFLICT_ACROSS_VARIANTS';
const byManual = (page: string) => `Serwisówka pasująca do kodu z Twojej tabliczki znamionowej (w ManualsLib rozdział: ${page}).`;

export const SPECS: Spec[] = [
  // Moduł 1 — lagi
  spec('fork_oil_seal_size', ['forks'], 'Wymiar uszczelniacza olejowego lagi (oil seal)', 'mm', CONFLICT,
    'Odczytaj nadruk na starym uszczelniaczu i zmierz suwmiarką chromowaną rurę.', [
      'Ariete ARI049: 35×48×8/9,5 mm (TCY) — niepotwierdzone na Twojej ladze.',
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
    byManual('Front Fork, str. 170')),
  spec('fork_oil_viscosity', ['forks'], 'Lepkość oleju do lag (fork oil grade)', 'SAE/W', NAMEPLATE,
    byManual('Specifications, str. 14 lub Front Fork, str. 170')),
  spec('torque_fork_top_cap', ['forks'], 'Moment: górny korek lagi (fork cap)', 'Nm', PDF,
    byManual('Torque Values, str. 16'), [MANUAL]),
  spec('torque_fork_bottom_damper_bolt', ['forks'], 'Moment: dolna śruba imbusowa tłumika (socket bolt)', 'Nm', PDF,
    byManual('Front Fork, str. 170'), [MANUAL]),
  spec('torque_upper_pinch_bolt', ['forks'], 'Moment: śruba zaciskowa górnej półki (upper pinch bolt)', 'Nm', PDF,
    byManual('Torque Values, str. 16; Steering Stem, str. 175'), [MANUAL, 'Górna i dolna półka często mają różne momenty — sprawdź każdą osobno.']),
  spec('torque_lower_pinch_bolt', ['forks'], 'Moment: śruba zaciskowa dolnej półki (lower pinch bolt)', 'Nm', PDF,
    byManual('Torque Values, str. 16; Steering Stem, str. 175'), [MANUAL]),
  spec('torque_front_axle', ['forks'], 'Moment: oś przedniego koła (front axle nut)', 'Nm', PDF,
    byManual('Torque Values, str. 16; Front Wheel, str. 166'), [MANUAL]),
  spec('torque_front_fender', ['forks'], 'Moment: śruby przedniego błotnika (front fender bolts)', 'Nm', PDF,
    byManual('Torque Values, str. 16')),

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
