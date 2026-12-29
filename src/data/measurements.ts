import type { ModuleId, PartKey } from '../types';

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

  // Potrzebne do dobrania narzędzi i części, zanim zaczniesz pracę
  { id: 'supportHeightMm', label: 'Wysokość punktu podparcia nad ziemią', unit: 'mm', hint: 'Mierz na stopce bocznej, do miejsca z instrukcji, nigdy do rury wydechu. Do tej wysokości dobierasz lewarek i kloc.', modules: ['forks', 'shock', 'engine_out'], numeric: true },
  { id: 'bleederTipMm', label: 'Końcówka odpowietrznika, średnica', unit: 'mm', hint: 'Suwmiarka pod gumowym kapturkiem. Wężyk ma mieć minimalnie mniejszy otwór, żeby siedział ciasno.', modules: ['fluid_front', 'fluid_rear', 'caliper', 'master_front', 'master_rear'], numeric: true },
  { id: 'hoseBoltThreadMm', label: 'Śruba przewodu hamulcowego, średnica gwintu', unit: 'mm', hint: 'Do niej dobierasz miedziane podkładki, po dwie na śrubę.', modules: ['caliper', 'master_front', 'master_rear'], numeric: true },
  { id: 'drainWasherMm', label: 'Podkładka śruby spustowej, średnica otworu', unit: 'mm', hint: 'Zmierz starą podkładkę po wykręceniu śruby. Nową kup z takim samym otworem.', modules: ['oil'], numeric: true },
  { id: 'plugThreadMm', label: 'Świeca, średnica gwintu', unit: 'mm', hint: 'Suwmiarka na gwincie wykręconej świecy. Dobierasz do niej końcówkę manometru i nową świecę.', modules: ['plug', 'compression'], numeric: true },
  { id: 'frontBearingMark', label: 'Numer na łożysku przedniego koła', unit: '', hint: 'Wybity na boku pierścienia. Po nim kupisz to samo łożysko w każdym sklepie.', modules: ['wheel_front'], numeric: false },
  { id: 'frontBearingOuterMm', label: 'Łożysko przodu, średnica zewnętrzna', unit: 'mm', hint: 'Dobijak lub nasadka ma mieć prawie taką samą średnicę i opierać się tylko na zewnętrznym pierścieniu.', modules: ['wheel_front'], numeric: true },
  { id: 'rearBearingMark', label: 'Numer na łożysku tylnego koła', unit: '', hint: 'Wybity na boku pierścienia. Z obu stron koła mogą być różne łożyska.', modules: ['wheel_rear'], numeric: false },
  { id: 'rearBearingOuterMm', label: 'Łożysko tyłu, średnica zewnętrzna', unit: 'mm', hint: 'Dobijak lub nasadka ma mieć prawie taką samą średnicę i opierać się tylko na zewnętrznym pierścieniu.', modules: ['wheel_rear'], numeric: true },
  { id: 'shockLengthMm', label: 'Amortyzator, odległość między śrubami', unit: 'mm', hint: 'Od środka górnego otworu do środka dolnego, bez obciążenia.', modules: ['shock'], numeric: true },
  { id: 'exhaustGasketMm', label: 'Uszczelka wydechu, średnica zewnętrzna', unit: 'mm', hint: 'Zmierz starą uszczelkę albo gniazdo w głowicy. Wydech był wymieniany, więc nie kupuj po modelu.', modules: ['exhaust'], numeric: true },
  { id: 'clutchCableMm', label: 'Linka sprzęgła, długość pancerza', unit: 'mm', hint: 'Mierz prostą linkę, od końca do końca pancerza.', modules: ['clutch_cable'], numeric: true },
  { id: 'throttleCableMm', label: 'Linka gazu, długość pancerza', unit: 'mm', hint: 'Mierz prostą linkę, od końca do końca pancerza.', modules: ['throttle_cable'], numeric: true },
  { id: 'flywheelThreadMm', label: 'Koło magnesowe, gwint na ściągacz', unit: 'mm', hint: 'Zmierz średnicę otworu z gwintem i policz odstęp między zwojami. Zapisz też, czy gwint jest wewnątrz, czy na zewnątrz.', modules: ['generator'], numeric: false },
];
export const MEASUREMENT_BY_ID = Object.fromEntries(MEASUREMENTS.map((m) => [m.id, m]));

export const PART_LABELS: Record<PartKey, string> = {
  forkOilSealBrandAndCode: 'Uszczelniacze olejowe lag',
  forkDustSealBrandAndCode: 'Pierścienie przeciwpyłowe',
  forkOilBrandAndViscosity: 'Olej do lag',
  frontBrakePadsBrandAndCode: 'Klocki przód',
  rearBrakePadsBrandAndCode: 'Klocki tył',
  brakeFluidBrand: 'Płyn hamulcowy',
};
