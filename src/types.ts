import type { Answers, VariantId } from './data/variants';

export type SpecStatus = 'VERIFIED' | 'USER_MEASURED' | 'UNVERIFIED';

export type BasicId = 'forks' | 'pads_front' | 'pads_rear' | 'fluid_front' | 'fluid_rear' | 'chain' | 'oil' | 'wash' | 'winter';
/** Naprawy z serwisówek, pokazywane w osobnej zakładce Serwis. */
export type ManualId =
  | 'plug' | 'airfilter' | 'valves' | 'compression' | 'fuel' | 'injector' | 'faults'
  | 'clutch_cable' | 'throttle_cable' | 'rear_pedal' | 'handlebar' | 'steering'
  | 'battery' | 'fuses' | 'bulbs' | 'switches' | 'starter' | 'ignition'
  | 'wheel_front' | 'wheel_rear' | 'sprockets' | 'shock' | 'swingarm' | 'exhaust' | 'bolts'
  | 'discs' | 'caliper' | 'master_front' | 'master_rear'
  | 'clutch' | 'oil_pump' | 'shifter' | 'generator' | 'engine_out' | 'head' | 'piston' | 'gearbox';
export type ModuleId = BasicId | ManualId;
export type ManualGroup = 'service' | 'controls' | 'electrics' | 'chassis' | 'brakes' | 'engine';

export type RearBrake = 'disc_visible_verify_in_daylight' | 'disc_confirmed' | 'drum_confirmed';

export type ForkLeak = 'unknown' | 'none' | 'left' | 'right' | 'both';

/** Podzespoły, które mogły zostać przełożone z innego motocykla. */
export type Component = 'fork' | 'frontWheel' | 'frontBrake' | 'rearBrake' | 'engine';
export type Origin = 'unknown' | 'original' | 'changed';

export interface Spec {
  component: Component;
  id: string;
  modules: ModuleId[];
  label: string;
  value: string | null;
  unit: string;
  status: SpecStatus;
  /** Plik + strona/sekcja/nr rysunku. Wymagane przy VERIFIED. */
  sourceRef: string | null;
  modelApplicability: string;
  /** Najmocniejszy trop: wartość z dokumentu podobnej wersji. Nigdy nie zmienia statusu na potwierdzony. */
  best: { text: string; from: string } | null;
  knownLeads: string[];
  /** Jak użytkownik może to sam potwierdzić. */
  howToConfirm: string;
}

export interface SpecOverride {
  value: string;
  /** Skąd użytkownik to wie (suwmiarka, nadruk, strona serwisówki). */
  source: string;
  at: string;
}

export interface Measurement {
  value: string | null;
  status: SpecStatus;
  note: string | null;
}

/** Każde mocowanie, które coś w instrukcji odkręca. Opis jest w `data/fasteners.ts`. */
export type ToolSizeKey =
  | 'forkUpperPinchBoltMm' | 'forkLowerPinchBoltMm' | 'forkTopCapMm' | 'forkBottomDamperAllenMm' | 'frontFenderBolts'
  | 'frontAxleNutAndBoltMm' | 'handlebarClampBolts' | 'barEndScrews' | 'stemNut' | 'steeringRingNut'
  | 'frontCaliperMountBoltsMm' | 'frontCaliperPadPinMm' | 'frontBleederValveHexMm' | 'rearCaliperMountBoltsMm' | 'rearCaliperPadPinMm'
  | 'rearBleederValveHexMm' | 'masterCylinderCoverScrewsType' | 'brakeHoseBolt' | 'masterClampBolts' | 'brakeLeverPivot'
  | 'rearPumpBolts' | 'discBolts' | 'brakePedalBolt' | 'stopSwitchNut' | 'rearAxleNutMm'
  | 'chainAdjusterMm' | 'sprocketCoverBolts' | 'frontSprocketBolts' | 'rearSprocketNuts' | 'shockBolts'
  | 'shockPreloadRing' | 'swingarmPivot' | 'rearHoseClip' | 'oilDrainBoltMm' | 'oilStrainerCapMm'
  | 'sparkPlug' | 'seatBolts' | 'airboxScrews' | 'headCoverBolts' | 'fuelPumpBolts'
  | 'fuelUnitScrews' | 'injectorBolt' | 'intakeClamp' | 'throttleAdjuster' | 'clutchAdjuster'
  | 'switchScrews' | 'batteryTerminals' | 'starterBolts' | 'starterCableNut' | 'coilBolts'
  | 'hornBolt' | 'headlightBolts' | 'winkerScrew' | 'exhaustNuts' | 'mufflerBolt'
  | 'engineFrontBolts' | 'engineRearBolts' | 'gearLeverBolt' | 'engineCoverBolts' | 'clutchSpringBolts'
  | 'clutchNut' | 'oilPumpScrews' | 'shiftBolts' | 'flywheelNut' | 'statorBolts'
  | 'tappetNut' | 'headNuts' | 'headSideBolts' | 'camChainTensioner' | 'camSprocketBolts'
  | 'crankcaseBolts';

export interface BikeProfile {
  oemModelCode: string;
  vin: string;
  fuelSystem: 'UNVERIFIED' | 'EFI' | 'CARBURETOR';
  odometerKm: string;
  exhaustBrand: string;
  rear: RearBrake;
  /** Wersja wskazana przez użytkownika. Podpowiada tropy, nie potwierdza wartości. */
  variant: VariantId | null;
  /** Cechy wyglądu do porównania wersji. Na start odczytane ze zdjęć. */
  traits: Answers;
  origin: Record<Component, Origin>;
  changesNote: string;
  frontLiftingMethod: string;
  parts: Record<PartKey, string>;
}

export type PartKey =
  | 'forkOilSealBrandAndCode' | 'forkDustSealBrandAndCode' | 'forkOilBrandAndViscosity'
  | 'frontBrakePadsBrandAndCode' | 'rearBrakePadsBrandAndCode' | 'brakeFluidBrand';

export interface RedFlagDef {
  id: string;
  label: string;
  action: string;
}

export interface Step {
  id: string;
  stage?: 'A' | 'B' | 'C' | 'J' | 'W';
  title: string;
  body: string[];
  why?: string;
  warn?: { level: 'caution' | 'stop'; text: string }[];
  /** Wszystkie punkty muszą być odhaczone, żeby zamknąć krok. */
  confirm?: string[];
  /** Bramka krytyczna — bez niej nie da się zamknąć modułu. */
  critical?: boolean;
  requires?: string[];
  /** Parametry pokazywane przy kroku. */
  specs?: string[];
  /** Każda grupa: wystarczy jeden potwierdzony parametr. Bez tego krok jest zablokowany. */
  needsSpec?: string[][];
  tools?: ToolSizeKey[];
  measure?: string[];
  redFlags?: RedFlagDef[];
  visual?: VisualRef;
  photoSlots?: string[];
  widget?: 'forkLeak' | 'rearBrake' | 'bleedMethod';
  tag?: 'install_front_pads' | 'lift';
}

export type VisualRef =
  | { kind: 'support' }
  | { kind: 'fork'; focus?: ForkPart[]; exploded?: boolean }
  | { kind: 'caliper'; focus?: CaliperZone[] }
  | { kind: 'hydraulic'; axis: Axis }
  | { kind: 'bike'; focus: string[] };

export type ForkPart =
  | 'cap' | 'spacer' | 'spring' | 'innerTube' | 'damper' | 'dustSeal' | 'clip' | 'oilSeal'
  | 'washer' | 'bushing' | 'lowerLeg' | 'bottomBolt';

export type CaliperZone =
  | 'slidePins' | 'padBack' | 'padFriction' | 'disc' | 'pistons' | 'bleeder' | 'padPin' | 'padSpring';

export type Axis = 'front' | 'rear';
export type BleedMethod = 'classic' | 'check_valve' | 'syringe';

export interface ModuleDef {
  id: ModuleId;
  kind: 'repair' | 'care' | 'manual';
  /** Tylko prace z zakładki Serwis: dział, trudność (4 = dla warsztatu), rozdziały serwisówek i to, czego nie zrobisz na parkingu. */
  group?: ManualGroup;
  level?: 1 | 2 | 3 | 4;
  basis?: string;
  shop?: string;
  code: string;
  title: string;
  short: string;
  order: number;
  intro: string;
  steps: Step[];
}

export interface RedFlagEntry {
  id: string;
  moduleId: ModuleId;
  stepId: string;
  label: string;
  action: string;
  note: string;
  at: string;
}

export interface LogEntry {
  id: string;
  at: string;
  title: string;
  odometerKm: string;
  note: string;
}

export interface ModuleProgress {
  done: string[];
  /** stepId -> indeksy odhaczonych punktów */
  confirms: Record<string, number[]>;
  finishedAt: string | null;
}

export interface ChallengeScore {
  best: number;
  total: number;
  at: string;
}

export interface AppState {
  schemaVersion: 1;
  profile: BikeProfile;
  forkLeak: ForkLeak;
  forkServiceDone: boolean;
  bleedMethod: BleedMethod;
  specOverrides: Record<string, SpecOverride>;
  measurements: Record<string, Measurement>;
  toolSizes: Record<ToolSizeKey, string | null>;
  progress: Record<ModuleId, ModuleProgress>;
  selectedModules: ModuleId[];
  packed: string[];
  redFlags: RedFlagEntry[];
  log: LogEntry[];
  scores: Partial<Record<ModuleId, ChallengeScore>>;
  /** Ostatnio oglądany krok w symulatorze. */
  lastStep: Partial<Record<ModuleId, string>>;
  /** Dodatki założone na model w garażu. */
  addons: string[];
}
