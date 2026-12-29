import type { ModuleId, ToolSizeKey, PartKey } from '../types';

export interface MeasurementDef { id: string; label: string; unit: string; hint: string; modules: ModuleId[]; numeric: boolean }

export const MEASUREMENTS: MeasurementDef[] = [
  { id: 'forkInnerTubeDiameterMm', label: 'Średnica chromowanej rury (inner tube)', unit: 'mm', hint: 'Suwmiarka na czystym chromie. Katalogi podają 35 albo 36.', modules: ['forks'], numeric: true },
  { id: 'forkProtrusionLeftMm', label: 'Wysunięcie lewej rury nad górną półkę', unit: 'mm', hint: 'Zmierz przed luzowaniem dolnej półki.', modules: ['forks'], numeric: true },
  { id: 'forkProtrusionRightMm', label: 'Wysunięcie prawej rury nad górną półkę', unit: 'mm', hint: 'Zmierz przed luzowaniem dolnej półki.', modules: ['forks'], numeric: true },
  { id: 'drainedForkOilLeftMl', label: 'Zlany olej, lewa laga', unit: 'ml', hint: 'Menzurka. To kontrola krzyżowa, nie ilość do zalania.', modules: ['forks'], numeric: true },
  { id: 'drainedForkOilRightMl', label: 'Zlany olej, prawa laga', unit: 'ml', hint: 'Menzurka. To kontrola krzyżowa, nie ilość do zalania.', modules: ['forks'], numeric: true },
  { id: 'forkAirGapHealthyMm', label: 'Poziom starego oleju w suchej ladze', unit: 'mm', hint: 'Laga, która nie cieknie. Rura wsunięta do końca, bez sprężyny, od krawędzi rury do oleju.', modules: ['forks'], numeric: true },
  { id: 'oldOilSealMarking', label: 'Nadruk na starym uszczelniaczu', unit: '', hint: 'Przepisz dokładnie: średnice, wysokość, typ.', modules: ['forks'], numeric: false },
  { id: 'frontDiscThicknessMm', label: 'Grubość przedniej tarczy', unit: 'mm', hint: 'W kilku miejscach, poza rantem. Wpisz najmniejszą.', modules: ['pads_front'], numeric: true },
  { id: 'frontDiscMinThicknessStamp', label: 'MIN. TH. na przedniej tarczy', unit: 'mm', hint: 'Wybite na tarczy, zwykle przy piaście.', modules: ['pads_front'], numeric: true },
  { id: 'frontPadFrictionRemainingMm', label: 'Pozostała okładzina, przód', unit: 'mm', hint: 'Sama okładzina, bez płytki nośnej.', modules: ['pads_front'], numeric: true },
  { id: 'rearDiscThicknessMm', label: 'Grubość tylnej tarczy', unit: 'mm', hint: 'W kilku miejscach, poza rantem. Wpisz najmniejszą.', modules: ['pads_rear'], numeric: true },
  { id: 'rearDiscMinThicknessStamp', label: 'MIN. TH. na tylnej tarczy', unit: 'mm', hint: 'Wybite na tarczy, zwykle przy piaście.', modules: ['pads_rear'], numeric: true },
  { id: 'rearPadFrictionRemainingMm', label: 'Pozostała okładzina, tył', unit: 'mm', hint: 'Sama okładzina, bez płytki nośnej.', modules: ['pads_rear'], numeric: true },
  { id: 'chainSlackMm', label: 'Luz łańcucha w najciaśniejszym miejscu', unit: 'mm', hint: 'Dolny bieg, w połowie między zębatkami. Od najniższego do najwyższego położenia.', modules: ['chain'], numeric: true },
  { id: 'oilChangeOdometerKm', label: 'Przebieg przy tej wymianie', unit: 'km', hint: 'Od niego liczysz następną wymianę.', modules: ['oil'], numeric: true },
  { id: 'batteryVoltageV', label: 'Napięcie akumulatora', unit: 'V', hint: 'Multimetr, pół godziny po ładowaniu, bez obciążenia.', modules: ['winter'], numeric: true },
];
export const MEASUREMENT_BY_ID = Object.fromEntries(MEASUREMENTS.map((m) => [m.id, m]));

export const TOOL_SIZE_LABELS: Record<ToolSizeKey, string> = {
  forkUpperPinchBoltMm: 'Śruba górnej półki',
  forkLowerPinchBoltMm: 'Śruba dolnej półki',
  forkTopCapMm: 'Górny korek lagi',
  forkBottomDamperAllenMm: 'Imbus dolnej śruby tłumika',
  frontAxleNutAndBoltMm: 'Nakrętka i łeb osi przedniej',
  frontCaliperMountBoltsMm: 'Śruby przedniego zacisku',
  frontCaliperPadPinMm: 'Pin klocków, przód',
  frontBleederValveHexMm: 'Odpowietrznik, przód',
  rearCaliperMountBoltsMm: 'Śruby tylnego zacisku',
  rearCaliperPadPinMm: 'Pin klocków, tył',
  rearBleederValveHexMm: 'Odpowietrznik, tył',
  masterCylinderCoverScrewsType: 'Wkręty wieczka zbiorniczka',
  rearAxleNutMm: 'Nakrętka tylnej osi',
  chainAdjusterMm: 'Napinacze łańcucha',
  oilDrainBoltMm: 'Śruba spustowa oleju',
  oilStrainerCapMm: 'Korek sitka oleju',
};

export const PART_LABELS: Record<PartKey, string> = {
  forkOilSealBrandAndCode: 'Uszczelniacze olejowe lag',
  forkDustSealBrandAndCode: 'Pierścienie przeciwpyłowe',
  forkOilBrandAndViscosity: 'Olej do lag',
  frontBrakePadsBrandAndCode: 'Klocki przód',
  rearBrakePadsBrandAndCode: 'Klocki tył',
  brakeFluidBrand: 'Płyn hamulcowy',
};
