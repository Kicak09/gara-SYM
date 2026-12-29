import type { ModuleId, ToolSizeKey } from '../types';
import { PA, S250 } from './specs-manual';

/** Rodzaj łba. Od niego zależy narzędzie i sposób pomiaru. */
export type Drive = 'hex' | 'allen' | 'cross' | 'torx' | 'hook' | 'plug';
export type FastenerGroup = 'front' | 'brakes' | 'rear' | 'engine' | 'electrics' | 'inside';
export const FASTENER_GROUPS: { id: FastenerGroup; label: string }[] = [
  { id: 'front', label: 'Przód i kierownica' }, { id: 'brakes', label: 'Hamulce' }, { id: 'rear', label: 'Tylne koło i napęd' },
  { id: 'engine', label: 'Silnik, zbiornik i wydech' }, { id: 'electrics', label: 'Elektryka' }, { id: 'inside', label: 'Wnętrze silnika' },
];

export interface Fastener {
  key: ToolSizeKey;
  group: FastenerGroup;
  label: string;
  /** Łeb pokazany na modelu. Na motocyklu może być inny, dlatego da się go zmienić przy wpisywaniu rozmiaru. */
  drive: Drive;
  /** Części modelu 3D, przy których pracuje klucz. */
  nodes: string[];
  jobs: ModuleId[];
  /** Średnica gwintu z serwisówek innych wersji. To trop, nie rozmiar klucza. */
  threads: { m: number; from: string }[];
  /** Łeb nietypowy: tabela kluczy do zwykłych śrub nic o nim nie mówi. */
  odd: boolean;
  /** Co trzeba najpierw zdjąć, żeby się do niego dostać. */
  hidden?: string;
  note?: string;
}

type Row = Omit<Fastener, 'nodes' | 'jobs' | 'threads' | 'odd'> & { nodes: string; jobs: string; threads?: Fastener['threads']; odd?: boolean };
const ROWS: Row[] = [
  { key: 'forkUpperPinchBoltMm', group: 'front', label: 'Śruby górnej półki (upper pinch bolt)', drive: 'hex', nodes: 'topPinchL topPinchR', jobs: 'forks steering bolts', threads: [{ m: 8, from: S250('1-11') }, { m: 10, from: PA('1-12') }] },
  { key: 'forkLowerPinchBoltMm', group: 'front', label: 'Śruby dolnej półki (lower pinch bolt)', drive: 'hex', nodes: 'lowPinchL lowPinchR', jobs: 'forks bolts', threads: [{ m: 8, from: S250('1-11') }, { m: 10, from: PA('1-12') }] },
  { key: 'forkTopCapMm', group: 'front', label: 'Górny korek lagi (fork cap)', drive: 'hex', nodes: 'capL capR', jobs: 'forks' },
  { key: 'forkBottomDamperAllenMm', group: 'front', label: 'Dolna śruba tłumika (socket bolt)', drive: 'allen', nodes: 'damperBoltL damperBoltR bfBolt', jobs: 'forks', note: 'Gniazdo jest głęboko, od spodu lagi. Potrzebny jest długi imbus.' },
  { key: 'frontFenderBolts', group: 'front', label: 'Śruby przedniego błotnika (fender bolts)', drive: 'hex', nodes: 'fenderBoltL1 fenderBoltL2 fenderBoltL3 fenderBoltR1 fenderBoltR2 fenderBoltR3', jobs: 'forks' },
  { key: 'frontAxleNutAndBoltMm', group: 'front', label: 'Nakrętka i łeb osi przedniej (front axle)', drive: 'hex', nodes: 'axleNutF', jobs: 'bolts discs forks steering wheel_front', threads: [{ m: 12, from: `${S250('1-11')} i ${PA('1-12')}` }], note: 'Zmierz oba końce osi. Mogą mieć różne rozmiary.' },
  { key: 'handlebarClampBolts', group: 'front', label: 'Śruby obejm kierownicy (handlebar bolts)', drive: 'allen', nodes: 'barClampBolts', jobs: 'bolts handlebar', threads: [{ m: 8, from: `${S250('1-11')} i ${PA('1-12')}` }] },
  { key: 'barEndScrews', group: 'front', label: 'Wkręty ciężarków kierownicy (bar ends)', drive: 'cross', nodes: 'barEndL barEndR', jobs: 'handlebar' },
  { key: 'stemNut', group: 'front', label: 'Środkowa nakrętka górnej półki (stem nut)', drive: 'hex', nodes: 'stemNut', jobs: 'steering', threads: [{ m: 22, from: S250('1-11') }], odd: true, note: 'To duży rozmiar. Często nie ma go w zestawie nasadek.' },
  { key: 'steeringRingNut', group: 'front', label: 'Pierścień łożyska główki (cone race)', drive: 'hook', nodes: 'coneNut', jobs: 'steering', hidden: 'Pod górną półką kierownicy.' },
  { key: 'frontCaliperMountBoltsMm', group: 'brakes', label: 'Śruby przedniego zacisku (caliper bolts)', drive: 'hex', nodes: 'calBoltF1 calBoltF2', jobs: 'bolts caliper discs forks pads_front steering wheel_front', threads: [{ m: 8, from: PA('1-12') }] },
  { key: 'frontCaliperPadPinMm', group: 'brakes', label: 'Pin klocków, przód (pad pin)', drive: 'allen', nodes: 'calF_pin1 calF_pin2', jobs: 'pads_front', note: 'Pin może być pod małą zaślepką.' },
  { key: 'frontBleederValveHexMm', group: 'brakes', label: 'Odpowietrznik, przód (bleeder valve)', drive: 'hex', nodes: 'calF_bleeder', jobs: 'caliper fluid_front master_front', threads: [{ m: 6, from: `${S250('1-11')} i ${PA('1-12')}` }], odd: true, note: 'Mierz pod gumowym kapturkiem. Klucz ma być oczkowy z sześcioma ściankami.' },
  { key: 'rearCaliperMountBoltsMm', group: 'brakes', label: 'Śruby tylnego zacisku (caliper bolts)', drive: 'hex', nodes: 'calBoltR1 calBoltR2', jobs: 'bolts pads_rear' },
  { key: 'rearCaliperPadPinMm', group: 'brakes', label: 'Pin klocków, tył (pad pin)', drive: 'allen', nodes: 'calR_pin1', jobs: 'pads_rear', note: 'Pin może być pod małą zaślepką.' },
  { key: 'rearBleederValveHexMm', group: 'brakes', label: 'Odpowietrznik, tył (bleeder valve)', drive: 'hex', nodes: 'calR_bleeder', jobs: 'fluid_rear master_rear', threads: [{ m: 6, from: S250('1-11') }], odd: true, note: 'Mierz pod gumowym kapturkiem. Klucz ma być oczkowy z sześcioma ściankami.' },
  { key: 'masterCylinderCoverScrewsType', group: 'brakes', label: 'Wkręty wieczka zbiorniczka (reservoir screws)', drive: 'cross', nodes: 'mcF_screw1 mcF_screw2 mcR_screw1 mcR_screw2', jobs: 'caliper fluid_front master_front fluid_rear master_rear', note: 'Te wkręty wyrabiają się najczęściej. Dopasuj grot, zanim cokolwiek obrócisz.' },
  { key: 'brakeHoseBolt', group: 'brakes', label: 'Śruba przewodu hamulcowego (hose bolt)', drive: 'hex', nodes: 'banjoF hoseBoltF pumpR', jobs: 'caliper master_front master_rear', threads: [{ m: 10, from: `${S250('1-11')} i ${PA('1-12')}` }], odd: true },
  { key: 'masterClampBolts', group: 'brakes', label: 'Śruby obejmy pompy przy kierownicy (master clamp)', drive: 'hex', nodes: 'mcFBolts', jobs: 'handlebar master_front' },
  { key: 'brakeLeverPivot', group: 'brakes', label: 'Śruba klamki hamulca (lever bolt)', drive: 'hex', nodes: 'leverF', jobs: 'master_front', threads: [{ m: 6, from: S250('1-11') }], note: 'Od spodu jest nakrętka. Zmierz też ją.' },
  { key: 'rearPumpBolts', group: 'brakes', label: 'Śruby tylnej pompy (rear master bolts)', drive: 'allen', nodes: 'pumpRBolts', jobs: 'master_rear' },
  { key: 'discBolts', group: 'brakes', label: 'Śruby tarczy hamulcowej (disc bolts)', drive: 'allen', nodes: 'discFBolts', jobs: 'discs', threads: [{ m: 8, from: PA('1-12') }], note: 'Siedzą na kleju. Imbus musi być nowy i wchodzić do końca.' },
  { key: 'brakePedalBolt', group: 'brakes', label: 'Śruba pedału hamulca (pedal bolt)', drive: 'hex', nodes: 'pedal', jobs: 'rear_pedal' },
  { key: 'stopSwitchNut', group: 'brakes', label: 'Nakrętka czujnika stopu (stop switch nut)', drive: 'hex', nodes: 'brakeSwNut', jobs: 'rear_pedal', odd: true, note: 'Zwykle plastikowa. Trzymaj czujnik, obracaj samą nakrętką.' },
  { key: 'rearAxleNutMm', group: 'rear', label: 'Nakrętka tylnej osi (rear axle nut)', drive: 'hex', nodes: 'axleNutR', jobs: 'bolts chain engine_out sprockets swingarm wheel_rear', threads: [{ m: 14, from: S250('1-11') }, { m: 16, from: PA('1-12') }], note: 'Z drugiej strony jest łeb osi. Zmierz też jego.' },
  { key: 'chainAdjusterMm', group: 'rear', label: 'Napinacze łańcucha (chain adjusters)', drive: 'hex', nodes: 'adjL adjR', jobs: 'chain wheel_rear', note: 'Są tam dwie nakrętki, jedna blokuje drugą. Potrzebujesz dwóch kluczy.' },
  { key: 'sprocketCoverBolts', group: 'rear', label: 'Śruby osłony przedniej zębatki (sprocket cover)', drive: 'hex', nodes: 'sprocketCoverBolts', jobs: 'engine_out sprockets', threads: [{ m: 6, from: S250('1-10') }] },
  { key: 'frontSprocketBolts', group: 'rear', label: 'Śruby płytki przedniej zębatki (sprocket plate)', drive: 'hex', nodes: 'sprocketPlateBolts', jobs: 'engine_out sprockets', threads: [{ m: 6, from: S250('1-10') }], hidden: 'Pod osłoną przedniej zębatki.' },
  { key: 'rearSprocketNuts', group: 'rear', label: 'Nakrętki tylnej zębatki (sprocket nuts)', drive: 'hex', nodes: 'sprocketRNuts', jobs: 'bolts sprockets', threads: [{ m: 8, from: S250('1-11') }] },
  { key: 'shockBolts', group: 'rear', label: 'Śruby amortyzatora (shock bolts)', drive: 'hex', nodes: 'shockBoltT shockBoltTNut shockBoltB shockBoltBNut', jobs: 'shock bolts swingarm', threads: [{ m: 10, from: `${S250('1-11')} i ${PA('1-12')}` }, { m: 8, from: PA('1-12') }], note: 'Zmierz łeb i nakrętkę, górę i dół.' },
  { key: 'shockPreloadRing', group: 'rear', label: 'Pierścień napięcia sprężyny (preload ring)', drive: 'hook', nodes: 'shock', jobs: 'shock' },
  { key: 'swingarmPivot', group: 'rear', label: 'Nakrętka osi wahacza (swingarm pivot)', drive: 'hex', nodes: 'pivotBolt pivotBoltNut', jobs: 'bolts swingarm', threads: [{ m: 10, from: `${S250('1-11')} i ${PA('1-12')}` }], note: 'Zmierz łeb i nakrętkę po drugiej stronie.' },
  { key: 'rearHoseClip', group: 'rear', label: 'Obejma przewodu na wahaczu (hose clip)', drive: 'cross', nodes: 'hoseR', jobs: 'swingarm' },
  { key: 'oilDrainBoltMm', group: 'engine', label: 'Śruba spustowa oleju (drain bolt)', drive: 'hex', nodes: 'oilDrain', jobs: 'clutch engine_out oil', threads: [{ m: 12, from: `${S250('1-10')} i ${PA('1-11')}` }] },
  { key: 'oilStrainerCapMm', group: 'engine', label: 'Korek sitka oleju (strainer cap)', drive: 'hex', nodes: 'strainerCap', jobs: 'oil', threads: [{ m: 30, from: `${S250('1-10')} i ${PA('1-11')}` }], odd: true },
  { key: 'sparkPlug', group: 'engine', label: 'Świeca (spark plug)', drive: 'plug', nodes: 'plug', jobs: 'compression plug valves', threads: [{ m: 10, from: `${S250('1-10')} i ${PA('1-11')}` }], odd: true, note: 'Sześciokąt świecy siedzi głęboko. Zmierz go na nowej świecy albo użyj klucza z zestawu motocykla.' },
  { key: 'seatBolts', group: 'engine', label: 'Śruby kanapy (seat bolts)', drive: 'hex', nodes: 'seatBolts', jobs: 'airfilter engine_out faults fuel ignition injector shock valves' },
  { key: 'airboxScrews', group: 'engine', label: 'Wkręty pokrywy filtra (air box screws)', drive: 'cross', nodes: 'airCoverScrews', jobs: 'airfilter', threads: [{ m: 6, from: PA('1-12') }], odd: true, hidden: 'Pod kanapą.' },
  { key: 'headCoverBolts', group: 'engine', label: 'Śruby pokrywy zaworów (head cover)', drive: 'hex', nodes: 'headCoverBolts', jobs: 'head valves', threads: [{ m: 6, from: S250('1-10') }], hidden: 'Pod zbiornikiem.', note: 'PA12B ma w tym miejscu dwa duże korki. Policz, co jest u Ciebie.' },
  { key: 'fuelPumpBolts', group: 'engine', label: 'Śruby pompy paliwa (fuel pump)', drive: 'hex', nodes: 'fuelPumpBolts', jobs: 'fuel', hidden: 'Od spodu zdjętego zbiornika.' },
  { key: 'fuelUnitScrews', group: 'engine', label: 'Wkręty czujnika paliwa (fuel unit)', drive: 'cross', nodes: 'fuelUnitScrews', jobs: 'fuel', hidden: 'Od spodu zdjętego zbiornika.' },
  { key: 'injectorBolt', group: 'engine', label: 'Mocowanie wtryskiwacza (injector)', drive: 'hex', nodes: 'injector', jobs: 'injector', hidden: 'Pod zbiornikiem.' },
  { key: 'intakeClamp', group: 'engine', label: 'Obejma gumy dolotu (intake clamp)', drive: 'cross', nodes: 'intakeBoot', jobs: 'injector', hidden: 'Pod zbiornikiem.' },
  { key: 'throttleAdjuster', group: 'engine', label: 'Nakrętka linki gazu (throttle adjuster)', drive: 'hex', nodes: 'throttleAdj', jobs: 'throttle_cable' },
  { key: 'clutchAdjuster', group: 'engine', label: 'Nakrętka linki sprzęgła przy silniku (clutch adjuster)', drive: 'hex', nodes: 'clutchArm', jobs: 'clutch_cable' },
  { key: 'switchScrews', group: 'electrics', label: 'Wkręty przełączników kierownicy (switch housing)', drive: 'cross', nodes: 'switchL_s1 switchL_s2 switchR_s1 switchR_s2', jobs: 'handlebar switches throttle_cable' },
  { key: 'batteryTerminals', group: 'electrics', label: 'Śruby klem akumulatora (battery terminals)', drive: 'cross', nodes: 'cableNeg cablePos', jobs: 'battery fuel starter switches winter', hidden: 'Pod boczną pokrywą.', note: 'Często pasuje i wkrętak, i mały klucz. Klucz trzyma lepiej.' },
  { key: 'starterBolts', group: 'electrics', label: 'Śruby rozrusznika (starter bolts)', drive: 'hex', nodes: 'starterBolts', jobs: 'starter' },
  { key: 'starterCableNut', group: 'electrics', label: 'Nakrętka grubego przewodu rozrusznika', drive: 'hex', nodes: 'starterCable', jobs: 'starter', hidden: 'Pod gumowym kapturkiem.' },
  { key: 'coilBolts', group: 'electrics', label: 'Śruby cewki zapłonowej (ignition coil)', drive: 'hex', nodes: 'coil', jobs: 'ignition', hidden: 'Pod zbiornikiem.' },
  { key: 'hornBolt', group: 'electrics', label: 'Śruba klaksonu (horn)', drive: 'hex', nodes: 'hornBolt', jobs: 'switches' },
  { key: 'headlightBolts', group: 'electrics', label: 'Śruby reflektora (headlight bolts)', drive: 'hex', nodes: 'headlight', jobs: 'bulbs' },
  { key: 'winkerScrew', group: 'electrics', label: 'Wkręt klosza kierunkowskazu (winker lens)', drive: 'cross', nodes: 'winkLens', jobs: 'bulbs' },
  { key: 'exhaustNuts', group: 'engine', label: 'Nakrętki wydechu przy głowicy (exhaust nuts)', drive: 'hex', nodes: 'pipeNuts', jobs: 'engine_out exhaust', threads: [{ m: 8, from: `${S250('1-11')} i ${PA('1-11')}` }], note: 'Wydech był wymieniany, więc nakrętki mogą być inne niż fabryczne.' },
  { key: 'mufflerBolt', group: 'engine', label: 'Śruba mocowania tłumika (muffler bolt)', drive: 'hex', nodes: 'mufflerBolt', jobs: 'bolts engine_out exhaust', threads: [{ m: 8, from: S250('1-11') }, { m: 10, from: PA('1-11') }], note: 'Wydech był wymieniany, więc śruba może być inna niż fabryczna.' },
  { key: 'engineFrontBolts', group: 'engine', label: 'Przednie śruby silnika (engine mounts)', drive: 'hex', nodes: 'engineFrontBolts', jobs: 'bolts engine_out', threads: [{ m: 8, from: S250('1-11') }, { m: 12, from: PA('1-12') }], note: 'Zmierz łeb i nakrętkę.' },
  { key: 'engineRearBolts', group: 'engine', label: 'Tylne śruby silnika (engine mounts)', drive: 'hex', nodes: 'engineRearBolts', jobs: 'bolts engine_out', threads: [{ m: 10, from: S250('1-11') }, { m: 12, from: PA('1-12') }], note: 'Zmierz łeb i nakrętkę.' },
  { key: 'gearLeverBolt', group: 'engine', label: 'Śruba dźwigni biegów (gear lever)', drive: 'hex', nodes: 'gear', jobs: 'bolts', threads: [{ m: 6, from: S250('1-11') }] },
  { key: 'engineCoverBolts', group: 'inside', label: 'Śruby bocznych pokryw silnika (crankcase covers)', drive: 'hex', nodes: 'coverRBolts coverLBolts', jobs: 'clutch oil_pump shifter generator', threads: [{ m: 6, from: `${S250('1-10')} i ${PA('1-11')}` }] },
  { key: 'clutchSpringBolts', group: 'inside', label: 'Śruby sprężyn sprzęgła (lifter plate)', drive: 'hex', nodes: 'lifterBolts', jobs: 'clutch', threads: [{ m: 6, from: S250('1-10') }], hidden: 'Pod prawą pokrywą silnika.' },
  { key: 'clutchNut', group: 'inside', label: 'Nakrętka kosza sprzęgła (clutch nut)', drive: 'hex', nodes: 'clutchNut', jobs: 'clutch', threads: [{ m: 16, from: S250('1-10') }, { m: 14, from: PA('1-11') }], hidden: 'Pod tarczami sprzęgła.' },
  { key: 'oilPumpScrews', group: 'inside', label: 'Wkręty pompy oleju (oil pump)', drive: 'cross', nodes: 'pumpBolts', jobs: 'oil_pump', threads: [{ m: 6, from: `${S250('1-10')} i ${PA('1-11')}` }], odd: true, hidden: 'Pod prawą pokrywą silnika.' },
  { key: 'shiftBolts', group: 'inside', label: 'Śruby mechanizmu zmiany biegów (shift cam)', drive: 'hex', nodes: 'stopperBolt drumBolt', jobs: 'shifter', hidden: 'Za koszem sprzęgła.' },
  { key: 'flywheelNut', group: 'inside', label: 'Nakrętka koła magnesowego (flywheel nut)', drive: 'hex', nodes: 'flyNut', jobs: 'generator valves', threads: [{ m: 14, from: `${S250('1-10')} i ${PA('1-11')}` }], hidden: 'Pod lewą pokrywą albo pod jej korkiem.' },
  { key: 'statorBolts', group: 'inside', label: 'Śruby stojana (stator bolts)', drive: 'hex', nodes: 'statorBolts', jobs: 'generator', threads: [{ m: 6, from: S250('1-10') }], hidden: 'Po wewnętrznej stronie lewej pokrywy.' },
  { key: 'tappetNut', group: 'inside', label: 'Nakrętka i śruba regulacji zaworu (tappet nut)', drive: 'hex', nodes: 'tapIn', jobs: 'valves', threads: [{ m: 5, from: `${S250('1-10')} i ${PA('1-11')}` }], odd: true, hidden: 'Pod pokrywą zaworów.', note: 'Potrzebujesz oczka do nakrętki i czegoś do przytrzymania samej śruby.' },
  { key: 'headNuts', group: 'inside', label: 'Nakrętki głowicy (cylinder head nuts)', drive: 'hex', nodes: 'headNuts', jobs: 'head', threads: [{ m: 10, from: S250('1-10') }, { m: 8, from: PA('1-11') }], hidden: 'Pod pokrywą zaworów.' },
  { key: 'headSideBolts', group: 'inside', label: 'Małe śruby z boku głowicy (head side bolts)', drive: 'hex', nodes: 'headSideBolts headEarBolts', jobs: 'head', threads: [{ m: 6, from: `${S250('1-10')} i ${PA('1-11')}` }] },
  { key: 'camChainTensioner', group: 'inside', label: 'Śruby napinacza rozrządu (cam chain tensioner)', drive: 'hex', nodes: 'tensionerBolts', jobs: 'head', threads: [{ m: 6, from: `${S250('1-10')} i ${PA('1-11')}` }] },
  { key: 'camSprocketBolts', group: 'inside', label: 'Śruby zębatki wałka rozrządu (cam sprocket)', drive: 'hex', nodes: 'camGearBolts', jobs: 'head', threads: [{ m: 6, from: S250('1-10') }], hidden: 'Pod pokrywą zaworów.' },
  { key: 'crankcaseBolts', group: 'inside', label: 'Śruby karteru (crankcase bolts)', drive: 'hex', nodes: 'caseBolts', jobs: 'gearbox', threads: [{ m: 6, from: `${S250('1-10')} i ${PA('1-11')}` }], hidden: 'Widoczne po zdjęciu lewej pokrywy.' },
];

export const FASTENERS: Fastener[] = ROWS.map((r) => ({ ...r, nodes: r.nodes.split(' '), jobs: r.jobs.split(' ') as ModuleId[], threads: r.threads ?? [], odd: r.odd ?? false }));
export const FASTENER_BY_KEY = Object.fromEntries(FASTENERS.map((f) => [f.key, f])) as Record<ToolSizeKey, Fastener>;
export const SIZE_KEYS = FASTENERS.map((f) => f.key);
export const fastenersOf = (id: ModuleId) => FASTENERS.filter((f) => f.jobs.includes(id));
/** Nazwa bez angielskiego dopisku, do list i etykiet. */
export const shortName = (f: Fastener) => f.label.replace(/ \([^()]*\)$/, '');

/** Narzędzia z torby, które pasują do danego łba, od najlepszego. */
const FITS: Record<Drive, string[]> = {
  hex: ['sockets', 'keys', 'adjuster-keys', 'rear-wrenches', 'ring6'], allen: ['allen', 'rear-wrenches'], cross: ['screwdrivers', 'screwdriver'], torx: ['allen'], hook: ['hook-key'], plug: ['plug-socket'],
};
const BEST: Partial<Record<ToolSizeKey, string>> = {
  frontBleederValveHexMm: 'ring6', rearBleederValveHexMm: 'ring6', chainAdjusterMm: 'adjuster-keys', rearCaliperMountBoltsMm: 'rear-wrenches', rearCaliperPadPinMm: 'rear-wrenches',
  stopSwitchNut: 'keys', throttleAdjuster: 'keys', clutchAdjuster: 'keys', tappetNut: 'keys', masterCylinderCoverScrewsType: 'screwdriver',
};
/** Które narzędzie z podanej torby odkręci to mocowanie. */
export function toolFor(f: Fastener, bag: string[]): string | null {
  return [BEST[f.key], ...FITS[f.drive]].find((id) => id !== undefined && bag.includes(id)) ?? null;
}

/* ---------- rozmiar wpisany przez użytkownika ---------- */

export const DRIVES: Record<Drive, { word: string; label: string; sizes: string[]; placeholder: string }> = {
  hex: { word: 'klucz', label: 'Sześciokąt', sizes: ['8', '10', '12', '13', '14', '17', '19', '22', '24', '27', '30'], placeholder: 'np. 14' },
  allen: { word: 'imbus', label: 'Imbus', sizes: ['4', '5', '6', '8', '10', '12', '14'], placeholder: 'np. 6' },
  cross: { word: 'krzyżak', label: 'Krzyżak', sizes: ['PH1', 'PH2', 'PH3', 'JIS 2', 'JIS 3'], placeholder: 'np. PH2' },
  torx: { word: 'torx', label: 'Torx', sizes: ['T25', 'T27', 'T30', 'T40', 'T45', 'T50'], placeholder: 'np. T30' },
  hook: { word: 'klucz hakowy', label: 'Klucz hakowy', sizes: [], placeholder: 'średnica pierścienia' },
  plug: { word: 'klucz do świec', label: 'Klucz do świec', sizes: ['14', '16', '18', '21'], placeholder: 'np. 16' },
};
/** Łby, między którymi można wybierać. Pierścień i świeca mają zawsze swoje narzędzie. */
export const drivesFor = (f: Fastener): Drive[] => (f.drive === 'hook' || f.drive === 'plug' ? [f.drive] : ['hex', 'allen', 'cross', 'torx']);

/** Zapis: sam rozmiar, a przy innym łbie niż na modelu także jego rodzaj, np. „imbus 6”. */
export function parseSize(f: Fastener, value: string): { drive: Drive; size: string } {
  for (const d of drivesFor(f)) { const w = `${DRIVES[d].word} `; if (value.toLowerCase().startsWith(w)) return { drive: d, size: value.slice(w.length).trim() }; }
  return { drive: f.drive, size: value.trim() };
}
export const writeSize = (f: Fastener, drive: Drive, size: string) => (!size.trim() ? '' : drive === f.drive ? size.trim() : `${DRIVES[drive].word} ${size.trim()}`);
export function sizeText(f: Fastener, value: string): string { const { drive, size } = parseSize(f, value); return `${DRIVES[drive].word} ${size}`; }

/* ---------- tropy i pomiar ---------- */

/** Zwykła śruba: klucz według średnicy gwintu. JIS: tabela Misumi, ISO: ISO 4014 i 4017, imbus: ISO 4762. */
const WRENCH: Record<number, { hex: string; allen?: string }> = {
  5: { hex: '8' }, 6: { hex: '10', allen: '5' }, 8: { hex: '12 (norma JIS) albo 13 (norma ISO)', allen: '6' }, 10: { hex: '14 (norma JIS) albo 16 (norma ISO)', allen: '8' }, 12: { hex: '17 (norma JIS) albo 18 (norma ISO)' },
};
/** Co wiadomo o rozmiarze, zanim ktoś go zmierzy. Zawsze tylko trop. */
export function sizeLeads(f: Fastener): string[] {
  return f.threads.map(({ m, from }) => {
    const w = f.odd ? undefined : f.drive === 'allen' ? WRENCH[m]?.allen : f.drive === 'hex' ? WRENCH[m]?.hex : undefined;
    return `Gwint M${m}: ${from}.${w ? ` Zwykła śruba z takim gwintem ma ${f.drive === 'allen' ? 'imbus' : 'klucz'} ${w}.` : ''}`;
  });
}

/** Jak dobrać narzędzie do łba. Bez liczb, bo te daje dopiero pomiar. */
export const HOW: Record<Drive, { tool: string; steps: string[]; without?: string }> = {
  hex: { tool: 'Suwmiarka, potem nasadka na próbę', steps: ['Oczyść łeb szczotką. Rdza i brud zmieniają wynik.', 'Zamknij szczęki suwmiarki na dwóch równoległych ściankach. Nie na rogach.', 'Odczytaj milimetry i zaokrąglij w górę do całości. To rozmiar klucza.', 'Załóż nasadkę na próbę. Ma wejść do końca i nie mieć luzu na boki.'], without: 'Bez suwmiarki: przymierzaj nasadki od większej do mniejszej. Dobra jest najmniejsza, która jeszcze wchodzi do końca.' },
  allen: { tool: 'Komplet imbusów', steps: ['Wydłub brud z gniazda cienkim szpikulcem.', 'Wkładaj imbusy od mniejszego do większego.', 'Dobry jest największy, który wchodzi do samego dna.', 'Porusz nim na boki. Jeśli ma luz, sprawdź następny rozmiar, zanim użyjesz siły.', 'Rozmiar jest wybity na kluczu. Przepisz go.'] },
  cross: { tool: 'Kilka wkrętaków krzyżakowych', steps: ['Oczyść krzyż szczoteczką.', 'Postaw grot w krzyżu i puść rękę. Dobry stoi prosto i się nie kołysze.', 'Obróć lekko bez dociskania. Jeśli wyskakuje, weź inny rozmiar.', 'Mała kropka obok krzyża oznacza wkręt JIS. Do niego lepszy jest grot JIS.', 'Oznaczenie jest wybite na trzpieniu wkrętaka.'] },
  torx: { tool: 'Komplet torxów', steps: ['Wydłub brud z gwiazdki.', 'Dobry jest największy torx, który wchodzi do dna i nie ma luzu.'] },
  hook: { tool: 'Suwmiarka', steps: ['Zmierz zewnętrzną średnicę pierścienia, w najszerszym miejscu.', 'Porównaj z zakresem wybitym na kluczu hakowym.', 'Zaczep hak w nacięciu. Ma leżeć całą krawędzią, nie samym czubkiem.'], without: 'Bez klucza hakowego nie uderzaj w nacięcia śrubokrętem. Wyrabiają się od razu.' },
  plug: { tool: 'Klucz do świec na próbę', steps: ['Przedmuchaj zagłębienie wokół świecy, żeby nic nie wpadło do cylindra.', 'Zmierz suwmiarką sześciokąt nowej świecy.', 'Włóż nasadkę pustą ręką. Ma opaść na świecę bez oporu.', 'Gumka albo magnes w środku utrzyma świecę przy wyjmowaniu.'], without: 'Według instrukcji SB125Ni klucz do świec jest w zestawie narzędzi motocykla.' },
};
