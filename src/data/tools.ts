import type { ModuleId, ToolSizeKey } from '../types';

export type ToolCategory = 'tools' | 'chem' | 'safety' | 'parts';
export const TOOL_CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: 'tools', label: 'Narzędzia' },
  { id: 'chem', label: 'Chemia i płyny' },
  { id: 'safety', label: 'Parking i BHP' },
  { id: 'parts', label: 'Części zamienne' },
];

export interface ToolItem {
  id: string;
  category: ToolCategory;
  label: string;
  note?: string;
  modules: ModuleId[];
  sizes?: ToolSizeKey[];
  specs?: string[];
}

const FORKS: ModuleId[] = ['forks'];
const PADS: ModuleId[] = ['pads_front', 'pads_rear'];
const FLUID: ModuleId[] = ['fluid_front', 'fluid_rear'];
const ALL: ModuleId[] = [...FORKS, ...PADS, ...FLUID];

export const TOOL_ITEMS: ToolItem[] = [
  // Narzędzia
  { id: 'sockets', category: 'tools', label: 'Zestaw nasadek z grzechotką i przedłużką', modules: [...FORKS, ...PADS], sizes: ['forkTopCapMm', 'frontAxleNutAndBoltMm', 'frontCaliperMountBoltsMm'] },
  { id: 'torque', category: 'tools', label: 'Klucz dynamometryczny', note: 'Bez potwierdzonego momentu klucz niczego nie rozstrzyga. Uzupełnij Pomiary.', modules: [...FORKS, ...PADS] },
  { id: 'allen', category: 'tools', label: 'Imbusy nasadowe, w tym długi do spodu lagi', modules: [...FORKS, ...PADS], sizes: ['forkUpperPinchBoltMm', 'forkLowerPinchBoltMm', 'forkBottomDamperAllenMm', 'frontCaliperPadPinMm'] },
  { id: 'caliper-gauge', category: 'tools', label: 'Suwmiarka', modules: [...FORKS, ...PADS] },
  { id: 'jack', category: 'tools', label: 'Lewarek i wąski kloc z twardego drewna', note: 'Wąski, nie szeroka deska: na Twoim zdjęciu rura pod silnikiem wisi najniżej i deska oparłaby się na niej.', modules: FORKS },
  { id: 'second-support', category: 'tools', label: 'Druga, niezależna podpora (kobyłka lub skrzynia + kliny)', modules: FORKS },
  { id: 'headstock-stand', category: 'tools', label: 'Opcja: stojak przedni pod główkę ramy', note: 'Całkowicie omija problem wydechu. Sprawdź, czy sworzeń główki ma od dołu otwór na trzpień.', modules: FORKS },
  { id: 'seal-pick', category: 'tools', label: 'Mały płaski wkrętak z zaokrągloną końcówką', note: 'Do pierścienia przeciwpyłowego i drucianego zabezpieczenia.', modules: FORKS },
  { id: 'pvc', category: 'tools', label: 'Rura PVC jako dobijak uszczelniacza', note: 'Średnicę wewnętrzną dobierz do zmierzonej rury nośnej.', modules: FORKS },
  { id: 'measuring-cup', category: 'tools', label: 'Dwie menzurki', note: 'Osobna na lewą i prawą lagę.', modules: FORKS },
  { id: 'gap-ruler', category: 'tools', label: 'Długa miarka lub strzykawka z rurką do poziomu oleju', modules: FORKS },
  { id: 'tie', category: 'tools', label: 'Sznurek lub grube trytytki do podwieszenia zacisku', modules: [...FORKS, ...PADS] },
  { id: 'soft-brush', category: 'tools', label: 'Miękka szczoteczka', modules: PADS },
  { id: 'ring6', category: 'tools', label: 'Klucz oczkowy 6-kątny do odpowietrznika', note: 'Nie płaski i nie 12-kątny.', modules: FLUID, sizes: ['frontBleederValveHexMm', 'rearBleederValveHexMm'] },
  { id: 'hose', category: 'tools', label: 'Przezroczysty wężyk i słoiczek', modules: FLUID },
  { id: 'check-valve', category: 'tools', label: 'Opcja: wężyk z zaworkiem zwrotnym', modules: FLUID },
  { id: 'syringe', category: 'tools', label: 'Duża strzykawka', note: 'Do odessania starego płynu ze zbiorniczka.', modules: [...PADS, ...FLUID] },
  { id: 'screwdriver', category: 'tools', label: 'Dobrze dopasowany wkrętak do wieczka zbiorniczka', modules: [...PADS, ...FLUID], sizes: ['masterCylinderCoverScrewsType'] },
  { id: 'rear-wrenches', category: 'tools', label: 'Klucze do tylnego zacisku i obejmy tłumika', modules: ['pads_rear', 'fluid_rear'], sizes: ['rearCaliperMountBoltsMm', 'rearCaliperPadPinMm'] },
  { id: 'marker', category: 'tools', label: 'Pisak do znaczenia dokręconych śrub', modules: ALL },

  // Chemia
  { id: 'fork-oil', category: 'chem', label: 'Olej do lag', modules: FORKS, specs: ['fork_oil_viscosity', 'fork_oil_capacity_per_leg'] },
  { id: 'threadlock', category: 'chem', label: 'Klej do gwintów, średni', note: 'Tylko jeśli przewiduje go instrukcja dla dolnej śruby tłumika.', modules: FORKS },
  { id: 'brake-cleaner', category: 'chem', label: 'Zmywacz do hamulców', modules: [...FORKS, ...PADS, ...FLUID] },
  { id: 'silicone-grease', category: 'chem', label: 'Smar silikonowy lub ceramiczny do prowadnic zacisku', note: 'Zgodny z gumą. Od miedzianego gumowe osłony mogą spuchnąć.', modules: PADS },
  { id: 'ceramic-paste', category: 'chem', label: 'Pasta ceramiczna na tył płytki nośnej', modules: PADS },
  { id: 'dot', category: 'chem', label: 'Płyn hamulcowy, nowa, fabrycznie zamknięta butelka', note: 'Butelka 0,5 l zwykle wystarcza na oba obwody.', modules: FLUID, specs: ['brake_fluid_type'] },
  { id: 'penetrant', category: 'chem', label: 'Penetrant do zapieczonych śrub', note: 'Z dala od tarczy i klocków.', modules: ALL },

  // BHP
  { id: 'gloves', category: 'safety', label: 'Rękawice nitrylowe', modules: ALL },
  { id: 'glasses', category: 'safety', label: 'Okulary ochronne', modules: ALL },
  { id: 'chock', category: 'safety', label: 'Dwa kliny pod tylne koło', modules: [...FORKS, ...PADS] },
  { id: 'straps', category: 'safety', label: 'Pasy transportowe do asekuracji', modules: FORKS },
  { id: 'cardboard', category: 'safety', label: 'Gruby karton pod koło i części', modules: ALL },
  { id: 'cover', category: 'safety', label: 'Folia i stary ręcznik na żółty zbiornik, lampę i błotnik', modules: ALL },
  { id: 'water', category: 'safety', label: 'Butelka z czystą wodą do spłukania płynu', modules: [...PADS, ...FLUID] },
  { id: 'rags', category: 'safety', label: 'Czyściwo bezpyłowe', modules: ALL },
  { id: 'waste', category: 'safety', label: 'Szczelne, podpisane pojemniki na odpady', note: 'Osobno olej, płyn hamulcowy i zaolejone szmaty. Oddaj w PSZOK.', modules: ALL },
  { id: 'lamp', category: 'safety', label: 'Czołówka', modules: ALL },

  // Części
  { id: 'p-oil-seals', category: 'parts', label: 'Uszczelniacze olejowe lag, 2 szt.', modules: FORKS, specs: ['fork_oil_seal_size'] },
  { id: 'p-dust-seals', category: 'parts', label: 'Pierścienie przeciwpyłowe, 2 szt.', modules: FORKS, specs: ['fork_dust_seal_oem'] },
  { id: 'p-washers', category: 'parts', label: 'Podkładki uszczelniające dolnej śruby tłumika, 2 szt.', note: 'Sprzedawane zwykle osobno. Dobierz po wykręceniu starych.', modules: FORKS },
  { id: 'p-cap-orings', category: 'parts', label: 'O-ringi górnych korków, 2 szt.', note: 'Jeśli korki je mają. Sprawdź na schemacie OEM.', modules: FORKS },
  { id: 'p-front-pads', category: 'parts', label: 'Klocki przód', modules: ['pads_front'], specs: ['front_brake_pads_code'] },
  { id: 'p-rear-pads', category: 'parts', label: 'Klocki tył', modules: ['pads_rear'], specs: ['rear_brake_pads_code'] },
  { id: 'p-bleeder', category: 'parts', label: 'Zapasowy odpowietrznik i kapturek', note: 'Dobierz po wykręceniu starego: gwint i długość.', modules: FLUID },
];
