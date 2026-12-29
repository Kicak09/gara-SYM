import type { ManualId, ModuleId } from '../types';
import { FASTENERS } from './fasteners';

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
  specs?: string[];
  /** Prace, które da się zrobić bez tej rzeczy. Reszta jest niezbędna. */
  optional: ModuleId[];
}

const FORKS: ModuleId[] = ['forks'];
const PADS: ModuleId[] = ['pads_front', 'pads_rear'];
const FLUID: ModuleId[] = ['fluid_front', 'fluid_rear'];
const ALL: ModuleId[] = [...FORKS, ...PADS, ...FLUID];
const CHAIN: ModuleId[] = ['chain'];
const OIL: ModuleId[] = ['oil'];
const WASH: ModuleId[] = ['wash'];
const WINTER: ModuleId[] = ['winter'];

/** Rzeczy potrzebne tylko w pracach z zakładki Serwis. */
const EXTRA: Omit<ToolItem, 'modules' | 'optional'>[] = [
  { id: 'meter', category: 'tools', label: 'Miernik elektryczny (multimetr)', note: 'Napięcie, opór i brzęczyk ciągłości. Najtańszy wystarczy.' },
  { id: 'spark-tester', category: 'tools', label: 'Tester iskry' },
  { id: 'fuse-puller', category: 'tools', label: 'Szczypce do bezpieczników', note: 'Zwykle leżą w pudełku bezpieczników.' },
  { id: 'jumper', category: 'tools', label: 'Kawałek przewodu z końcówkami' },
  { id: 'plug-socket', category: 'tools', label: 'Długa nasadka do świec z gumą w środku' },
  { id: 'feeler', category: 'tools', label: 'Szczelinomierz' },
  { id: 'comp-gauge', category: 'tools', label: 'Manometr do pomiaru kompresji', note: 'Z końcówką do gwintu Twojej świecy.' },
  { id: 'screwdrivers', category: 'tools', label: 'Wkrętaki krzyżakowe i płaskie' },
  { id: 'keys', category: 'tools', label: 'Klucze płasko-oczkowe' },
  { id: 'pliers', category: 'tools', label: 'Szczypce: płaskie i do pierścieni zabezpieczających' },
  { id: 'hook-key', category: 'tools', label: 'Klucz hakowy', note: 'Do pierścieni z nacięciami: amortyzator i główka ramy.' },
  { id: 'rubber-hammer', category: 'tools', label: 'Gumowy młotek i kawałek twardego drewna' },
  { id: 'puller', category: 'tools', label: 'Ściągacz do łożysk' },
  { id: 'bearing-drift', category: 'tools', label: 'Dobijak do łożysk i bieżni', note: 'Może być nasadka o średnicy zewnętrznego pierścienia.' },
  { id: 'fly-puller', category: 'tools', label: 'Ściągacz koła magnesowego', note: 'Gwint dobierz do swojego koła przed zakupem.' },
  { id: 'clutch-holder', category: 'tools', label: 'Przyrząd do przytrzymania kosza sprzęgła i koła' },
  { id: 'valve-tool', category: 'tools', label: 'Przyrząd do ściskania sprężyn zaworowych' },
  { id: 'chain-tool', category: 'tools', label: 'Rozkuwacz do łańcucha' },
  { id: 'micrometer', category: 'tools', label: 'Mikrometr', note: 'Suwmiarka zahaczy o rant tarczy i pokaże za dużo.' },
  { id: 'bore-gauge', category: 'tools', label: 'Średnicówka do cylindra', note: 'Ma ją każdy zakład obróbki. Pomiar trwa tam kilka minut.' },
  { id: 'straightedge', category: 'tools', label: 'Prosty liniał stalowy' },
  { id: 'magnet-tray', category: 'tools', label: 'Pudełka na śruby i karton z narysowaną pokrywą' },
  { id: 'phone', category: 'tools', label: 'Telefon do zdjęć przed rozebraniem' },
  { id: 'frame-support', category: 'tools', label: 'Podpory pod ramę: stojak pod główkę i kobyłka', note: 'Motocykl ma stać bez tylnego koła lub bez silnika. Nigdy na rurze wydechu.' },
  { id: 'helper', category: 'tools', label: 'Druga osoba' },
  { id: 'filter-oil', category: 'chem', label: 'Olej do filtrów gąbkowych' },
  { id: 'contact-spray', category: 'chem', label: 'Preparat do styków elektrycznych' },
  { id: 'grease', category: 'chem', label: 'Smar łożyskowy' },
  { id: 'throttle-cleaner', category: 'chem', label: 'Środek do czyszczenia przepustnic' },
  { id: 'thread-glue', category: 'chem', label: 'Średni klej do gwintów' },
  { id: 'extinguisher', category: 'safety', label: 'Gaśnica', note: 'Przy każdej pracy z otwartym paliwem.' },
  { id: 'canister', category: 'safety', label: 'Kanister na paliwo' },
  { id: 'blanket', category: 'safety', label: 'Gruby koc lub ręcznik' },
  { id: 'p-plug', category: 'parts', label: 'Świeca zapłonowa', specs: ['plug_type'] },
  { id: 'p-air', category: 'parts', label: 'Wkład filtra powietrza', note: 'Zdejmij stary i kup taki sam: gąbkę albo papier.' },
  { id: 'p-tank-seal', category: 'parts', label: 'Uszczelka pompy paliwa i podkładka czujnika' },
  { id: 'p-cable', category: 'parts', label: 'Nowa linka', note: 'Porównaj długość pancerza i końcówki ze starą.' },
  { id: 'p-fuses', category: 'parts', label: 'Zapasowe bezpieczniki', specs: ['fuse_rating'] },
  { id: 'p-bulbs', category: 'parts', label: 'Żarówki', specs: ['bulb_head', 'bulb_wink'] },
  { id: 'p-bearings', category: 'parts', label: 'Łożyska i uszczelniacze, komplet', note: 'Numer jest wybity na pierścieniu łożyska.' },
  { id: 'p-cush', category: 'parts', label: 'Gumy zabieraka, komplet' },
  { id: 'p-chain-kit', category: 'parts', label: 'Łańcuch, obie zębatki i spinka', specs: ['chain_size'] },
  { id: 'p-steering', category: 'parts', label: 'Komplet łożysk główki ramy' },
  { id: 'p-shock', category: 'parts', label: 'Amortyzator tylny', note: 'Porównaj długość między śrubami i szerokość ucha.' },
  { id: 'p-pipe-gasket', category: 'parts', label: 'Uszczelka kolektora wydechu' },
  { id: 'p-disc', category: 'parts', label: 'Tarcza, nowe śruby i nowe klocki' },
  { id: 'p-hose-washers', category: 'parts', label: 'Miedziane podkładki śruby przewodu, po dwie na śrubę' },
  { id: 'p-master-kit', category: 'parts', label: 'Zestaw naprawczy pompy hamulcowej', specs: ['master_bore'] },
  { id: 'p-gaskets', category: 'parts', label: 'Uszczelki silnika do tej pracy', note: 'Kup przed rozebraniem. Zamów według kodu silnika z tabliczki.' },
  { id: 'p-clutch', category: 'parts', label: 'Tarcze i sprężyny sprzęgła, komplet' },
  { id: 'p-engine', category: 'parts', label: 'Zużyte części silnika', note: 'Zamów dopiero po pomiarach.' },
];
/** Torba do każdej pracy z zakładki Serwis. */
const BAG: Record<ManualId, string> = {
  plug: 'plug-socket feeler torque sockets rags gloves p-plug',
  airfilter: 'screwdrivers sockets rags gloves kerosene filter-oil waste p-air',
  valves: 'feeler keys screwdrivers sockets torque plug-socket rubber-hammer rags lamp extinguisher p-gaskets',
  compression: 'comp-gauge plug-socket sockets engine-oil rags gloves glasses',
  fuel: 'sockets pliers screwdrivers meter gloves glasses rags extinguisher canister blanket p-tank-seal',
  injector: 'meter sockets screwdrivers pliers throttle-cleaner gloves glasses rags extinguisher p-tank-seal',
  faults: 'jumper phone lamp contact-spray meter screwdrivers sockets',
  clutch_cable: 'keys pliers ruler grease gloves phone p-cable',
  throttle_cable: 'keys screwdrivers pliers ruler grease phone p-cable',
  rear_pedal: 'keys pliers ruler grease gloves rags phone',
  handlebar: 'allen sockets torque screwdrivers tie blanket phone cover grease',
  steering: 'hook-key sockets torque allen headstock-stand rubber-hammer bearing-drift grease magnet-tray tie cover rags glasses helper p-steering',
  battery: 'meter charger sockets screwdrivers anti-rust soft-brush glasses gloves',
  fuses: 'fuse-puller meter screwdrivers phone lamp contact-spray p-fuses',
  bulbs: 'screwdrivers sockets phone rags gloves contact-spray p-bulbs',
  switches: 'meter screwdrivers sockets contact-spray grease magnet-tray phone',
  starter: 'screwdrivers meter sockets keys torque engine-oil gloves glasses rags',
  ignition: 'spark-tester meter plug-socket sockets contact-spray phone gloves',
  wheel_front: 'headstock-stand sockets torque allen tie puller bearing-drift rubber-hammer grease brake-cleaner gloves glasses rags p-bearings',
  wheel_rear: 'rear-stand sockets keys torque tie puller bearing-drift rubber-hammer grease gloves glasses rags p-bearings p-cush',
  sprockets: 'rear-stand sockets keys torque chain-tool pliers ruler chain-lube chain-cleaner gloves rags helper p-chain-kit',
  shock: 'frame-support hook-key sockets keys torque chock grease gloves p-shock',
  swingarm: 'screwdrivers frame-support sockets keys torque rubber-hammer tie kerosene grease gloves rags helper p-bearings',
  exhaust: 'sockets keys torque penetrant screwdrivers gloves rags rubber-hammer p-pipe-gasket',
  bolts: 'torque sockets allen keys marker lamp thread-glue',
  discs: 'micrometer headstock-stand allen torque sockets thread-glue brake-cleaner gloves rags p-disc',
  caliper: 'screwdrivers sockets keys torque hose syringe dot water cover gloves glasses rags p-hose-washers',
  master_front: 'sockets keys pliers screwdrivers syringe hose dot water cover gloves glasses rags magnet-tray p-master-kit p-hose-washers',
  master_rear: 'screwdrivers allen sockets keys pliers syringe hose dot water cover gloves glasses rags magnet-tray p-master-kit p-hose-washers',
  clutch: 'sockets torque clutch-holder rubber-hammer caliper-gauge feeler drain-pan funnel engine-oil magnet-tray phone gloves rags waste p-clutch p-gaskets',
  oil_pump: 'screwdrivers sockets torque clutch-holder feeler straightedge drain-pan funnel engine-oil kerosene magnet-tray phone gloves rags waste p-gaskets',
  shifter: 'sockets torque clutch-holder pliers drain-pan funnel engine-oil magnet-tray phone gloves rags waste p-gaskets',
  generator: 'meter sockets torque clutch-holder fly-puller rubber-hammer drain-pan engine-oil magnet-tray phone gloves rags p-gaskets',
  engine_out: 'frame-support jack helper sockets keys torque pliers drain-pan phone marker blanket extinguisher gloves rags engine-oil p-pipe-gasket',
  head: 'sockets torque feeler straightedge valve-tool rubber-hammer caliper-gauge micrometer magnet-tray phone engine-oil kerosene gloves glasses rags p-gaskets p-engine',
  piston: 'feeler straightedge micrometer bore-gauge pliers rubber-hammer magnet-tray phone engine-oil gloves glasses rags p-gaskets p-engine',
  gearbox: 'sockets torque rubber-hammer puller bearing-drift feeler micrometer magnet-tray phone engine-oil gloves rags p-gaskets p-engine',
};

const BASIC: Omit<ToolItem, 'optional'>[] = [
  // Narzędzia
  { id: 'sockets', category: 'tools', label: 'Zestaw nasadek z grzechotką i przedłużką', modules: [...FORKS, ...PADS, ...CHAIN, ...OIL] },
  { id: 'torque', category: 'tools', label: 'Klucz dynamometryczny', note: 'Bez potwierdzonego momentu klucz niczego nie rozstrzyga. Wpisz go w Ustawieniach.', modules: [...FORKS, ...PADS, ...CHAIN, ...OIL] },
  { id: 'allen', category: 'tools', label: 'Imbusy nasadowe, w tym długi do spodu lagi', modules: [...FORKS, ...PADS] },
  { id: 'caliper-gauge', category: 'tools', label: 'Suwmiarka', note: 'Do dobrania kluczy, uszczelniaczy i klocków.', modules: [...FORKS, ...PADS] },
  { id: 'jack', category: 'tools', label: 'Lewarek i wąski kloc z twardego drewna', note: 'Wąski, nie szeroka deska: na Twoim zdjęciu rura pod silnikiem wisi najniżej i deska oparłaby się na niej.', modules: FORKS },
  { id: 'second-support', category: 'tools', label: 'Druga, niezależna podpora (kobyłka lub skrzynia + kliny)', modules: FORKS },
  { id: 'headstock-stand', category: 'tools', label: 'Stojak przedni pod główkę ramy', note: 'Całkowicie omija problem wydechu. Sprawdź, czy sworzeń główki ma od dołu otwór na trzpień.', modules: FORKS },
  { id: 'seal-pick', category: 'tools', label: 'Mały płaski wkrętak z zaokrągloną końcówką', note: 'Do pierścienia przeciwpyłowego i drucianego zabezpieczenia.', modules: FORKS },
  { id: 'pvc', category: 'tools', label: 'Rura PVC jako dobijak uszczelniacza', note: 'Średnicę wewnętrzną dobierz do zmierzonej rury nośnej.', modules: FORKS },
  { id: 'measuring-cup', category: 'tools', label: 'Dwie menzurki', note: 'Osobna na lewą i prawą lagę.', modules: FORKS },
  { id: 'gap-ruler', category: 'tools', label: 'Długa miarka lub strzykawka z rurką do poziomu oleju', modules: FORKS },
  { id: 'tie', category: 'tools', label: 'Sznurek lub grube trytytki do podwieszenia zacisku', modules: [...FORKS, ...PADS] },
  { id: 'soft-brush', category: 'tools', label: 'Miękka szczoteczka', modules: PADS },
  { id: 'ring6', category: 'tools', label: 'Klucz oczkowy 6-kątny do odpowietrznika', note: 'Nie płaski i nie 12-kątny.', modules: FLUID },
  { id: 'hose', category: 'tools', label: 'Przezroczysty wężyk i słoiczek', modules: FLUID },
  { id: 'check-valve', category: 'tools', label: 'Wężyk z zaworkiem zwrotnym', modules: FLUID },
  { id: 'syringe', category: 'tools', label: 'Duża strzykawka', note: 'Do odessania starego płynu ze zbiorniczka.', modules: [...PADS, ...FLUID] },
  { id: 'screwdriver', category: 'tools', label: 'Dobrze dopasowany wkrętak do wieczka zbiorniczka', modules: [...PADS, ...FLUID, ...WINTER] },
  { id: 'rear-wrenches', category: 'tools', label: 'Klucze do tylnego zacisku i obejmy tłumika', modules: ['pads_rear', 'fluid_rear'] },
  { id: 'marker', category: 'tools', label: 'Pisak do znaczenia dokręconych śrub', modules: [...ALL, ...CHAIN, ...OIL] },

  { id: 'rear-stand', category: 'tools', label: 'Stojak pod tylny wahacz', note: 'Bez niego przetaczasz motocykl po kawałku na stopce bocznej.', modules: [...CHAIN, ...WASH, ...WINTER] },
  { id: 'chain-brush', category: 'tools', label: 'Szczotka do łańcucha', note: 'Trzymaj ją osobno. Nie dotyka lakieru ani hamulców.', modules: [...CHAIN, ...WASH, ...WINTER] },
  { id: 'ruler', category: 'tools', label: 'Miarka lub linijka', modules: CHAIN },
  { id: 'adjuster-keys', category: 'tools', label: 'Dwa klucze płaskie do napinaczy łańcucha', modules: CHAIN },
  { id: 'drain-pan', category: 'tools', label: 'Miska na olej', note: 'Większa, niż wynosi pojemność silnika.', modules: OIL },
  { id: 'funnel', category: 'tools', label: 'Lejek i miarka do oleju', modules: OIL },
  { id: 'buckets', category: 'tools', label: 'Dwa wiadra i miękka gąbka', note: 'Jedno z szamponem, drugie do płukania gąbki.', modules: WASH },
  { id: 'microfibre', category: 'tools', label: 'Miękkie ręczniki z mikrofibry', modules: WASH },
  { id: 'pressure-gauge', category: 'tools', label: 'Miernik ciśnienia i pompka', modules: WINTER, specs: ['tyre_pressure_front', 'tyre_pressure_rear'] },
  { id: 'charger', category: 'tools', label: 'Automatyczna ładowarka do akumulatorów motocyklowych', modules: WINTER, specs: ['battery_type'] },

  // Chemia
  { id: 'fork-oil', category: 'chem', label: 'Olej do lag', modules: FORKS, specs: ['fork_oil_viscosity', 'fork_oil_capacity_per_leg'] },
  { id: 'threadlock', category: 'chem', label: 'Klej do gwintów, średni', note: 'Tylko jeśli przewiduje go instrukcja dla dolnej śruby tłumika.', modules: FORKS },
  { id: 'brake-cleaner', category: 'chem', label: 'Zmywacz do hamulców', modules: [...FORKS, ...PADS, ...FLUID] },
  { id: 'silicone-grease', category: 'chem', label: 'Smar silikonowy lub ceramiczny do prowadnic zacisku', note: 'Zgodny z gumą. Od miedzianego gumowe osłony mogą spuchnąć.', modules: PADS },
  { id: 'ceramic-paste', category: 'chem', label: 'Pasta ceramiczna na tył płytki nośnej', modules: PADS },
  { id: 'dot', category: 'chem', label: 'Płyn hamulcowy, nowa, fabrycznie zamknięta butelka', note: 'Butelka 0,5 l zwykle wystarcza na oba obwody.', modules: FLUID, specs: ['brake_fluid_type'] },
  { id: 'penetrant', category: 'chem', label: 'Penetrant do zapieczonych śrub', note: 'Z dala od tarczy i klocków.', modules: ALL },
  { id: 'chain-cleaner', category: 'chem', label: 'Środek do czyszczenia łańcucha albo nafta', note: 'Nie benzyna i nie zmywacz do hamulców, bo niszczą o-ringi w łańcuchu.', modules: [...CHAIN, ...WASH] },
  { id: 'chain-lube', category: 'chem', label: 'Smar do łańcucha', note: 'Jeśli łańcuch ma o-ringi, etykieta musi to dopuszczać.', modules: [...CHAIN, ...WASH, ...WINTER] },
  { id: 'engine-oil', category: 'chem', label: 'Olej silnikowy do mokrego sprzęgła', note: 'Szukaj oznaczenia JASO MA. Samochodowy może powodować ślizganie sprzęgła.', modules: OIL, specs: ['engine_oil_grade', 'engine_oil_volume'] },
  { id: 'kerosene', category: 'chem', label: 'Nafta do umycia sitka', modules: OIL },
  { id: 'shampoo', category: 'chem', label: 'Szampon motocyklowy lub samochodowy', note: 'Nie płyn do naczyń, bo zmywa wosk.', modules: WASH },
  { id: 'wax', category: 'chem', label: 'Wosk do lakieru', modules: WASH },
  { id: 'stabilizer', category: 'chem', label: 'Stabilizator paliwa', modules: WINTER },
  { id: 'anti-rust', category: 'chem', label: 'Środek przeciw rdzy na śruby i wazelina techniczna na klemy', modules: WINTER },

  // BHP
  { id: 'gloves', category: 'safety', label: 'Rękawice nitrylowe', modules: [...ALL, ...CHAIN, ...OIL, ...WASH, ...WINTER] },
  { id: 'glasses', category: 'safety', label: 'Okulary ochronne', modules: [...ALL, ...CHAIN, ...OIL] },
  { id: 'chock', category: 'safety', label: 'Dwa kliny pod tylne koło', modules: [...FORKS, ...PADS] },
  { id: 'straps', category: 'safety', label: 'Pasy transportowe do asekuracji', modules: FORKS },
  { id: 'cardboard', category: 'safety', label: 'Gruby karton pod koło i części', modules: [...ALL, ...CHAIN, ...OIL] },
  { id: 'cover', category: 'safety', label: 'Folia i stary ręcznik na żółty zbiornik, lampę i błotnik', modules: ALL },
  { id: 'water', category: 'safety', label: 'Butelka z czystą wodą do spłukania płynu', modules: [...PADS, ...FLUID] },
  { id: 'rags', category: 'safety', label: 'Czyściwo bezpyłowe', modules: [...ALL, ...CHAIN, ...OIL, ...WASH, ...WINTER] },
  { id: 'waste', category: 'safety', label: 'Szczelne, podpisane pojemniki na odpady', note: 'Osobno olej, płyn hamulcowy i zaolejone szmaty. Oddaj w PSZOK.', modules: [...ALL, ...CHAIN, ...OIL] },
  { id: 'lamp', category: 'safety', label: 'Czołówka', modules: [...ALL, ...CHAIN, ...OIL, ...WINTER] },
  { id: 'plug-bag', category: 'safety', label: 'Worek z gumką na wylot tłumika i taśma na stacyjkę', modules: [...WASH, ...WINTER] },
  { id: 'bike-cover', category: 'safety', label: 'Oddychający pokrowiec', modules: WINTER },

  // Części
  { id: 'p-oil-seals', category: 'parts', label: 'Uszczelniacze olejowe lag, 2 szt.', modules: FORKS, specs: ['fork_oil_seal_size'] },
  { id: 'p-dust-seals', category: 'parts', label: 'Pierścienie przeciwpyłowe, 2 szt.', modules: FORKS, specs: ['fork_dust_seal_oem'] },
  { id: 'p-washers', category: 'parts', label: 'Podkładki uszczelniające dolnej śruby tłumika, 2 szt.', note: 'Sprzedawane zwykle osobno. Dobierz po wykręceniu starych.', modules: FORKS },
  { id: 'p-cap-orings', category: 'parts', label: 'O-ringi górnych korków, 2 szt.', note: 'Jeśli korki je mają. Sprawdź na schemacie OEM.', modules: FORKS },
  { id: 'p-front-pads', category: 'parts', label: 'Klocki przód', modules: ['pads_front'], specs: ['front_brake_pads_code'] },
  { id: 'p-rear-pads', category: 'parts', label: 'Klocki tył', modules: ['pads_rear'], specs: ['rear_brake_pads_code'] },
  { id: 'p-bleeder', category: 'parts', label: 'Zapasowy odpowietrznik i kapturek', note: 'Dobierz po wykręceniu starego: gwint i długość.', modules: FLUID },
  { id: 'p-drain-washer', category: 'parts', label: 'Podkładka śruby spustowej', note: 'Nowa przy każdej wymianie. Rozmiar dobierz po starej.', modules: OIL },
  { id: 'p-strainer-oring', category: 'parts', label: 'O-ring korka sitka', note: 'Na zapas, gdyby stary był spłaszczony lub pęknięty.', modules: OIL },
  { id: 'p-cotter', category: 'parts', label: 'Zawleczka nakrętki tylnej osi', note: 'Tylko jeśli u Ciebie jest. Sprawdź przed zakupem.', modules: CHAIN },
];

/** Rzeczy, które ułatwiają pracę, ale jej nie blokują. Lista prac zawęża to do wybranych. */
const EASIER: Record<string, ModuleId[] | 'all'> = {
  'headstock-stand': ['forks'], 'rear-stand': ['chain', 'wash', 'winter'], 'thread-glue': ['bolts'],
  'check-valve': 'all', marker: 'all', lamp: 'all', phone: 'all', 'magnet-tray': 'all', 'fuse-puller': 'all', cardboard: 'all', 'bike-cover': 'all', wax: 'all', penetrant: 'all', 'contact-spray': 'all',
  'soft-brush': 'all', 'p-cap-orings': 'all', 'p-bleeder': 'all', 'p-strainer-oring': 'all', 'p-cotter': 'all', straightedge: ['oil_pump'],
};
const manualIds = Object.keys(BAG) as ManualId[];
/** Suwmiarka jest potrzebna wszędzie tam, gdzie trzeba dobrać klucz do łba. */
const MEASURED = [...new Set(FASTENERS.filter((f) => f.drive !== 'cross').flatMap((f) => f.jobs))];
const usedIn = (id: string): ModuleId[] => [...manualIds.filter((m) => BAG[m].split(' ').includes(id)), ...(id === 'caliper-gauge' ? MEASURED : [])];
export const TOOL_ITEMS: ToolItem[] = [...BASIC, ...EXTRA.map((t) => ({ ...t, modules: [] as ModuleId[] }))].map((t) => {
  const modules = [...new Set([...t.modules, ...usedIn(t.id)])], e = EASIER[t.id];
  return { ...t, modules, optional: e === 'all' ? modules : modules.filter((m) => e?.includes(m)) };
});
/** Tylko do testu: każda nazwa z listy musi istnieć. */
export const BAG_IDS = [...new Set([...Object.values(BAG).flatMap((x) => x.split(' ')), ...Object.keys(EASIER)])];
