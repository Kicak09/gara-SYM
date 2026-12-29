export interface HotspotDef { id: string; label: string; text: string; module?: 'forks' | 'pads_front' | 'pads_rear' | 'fluid_front' | 'fluid_rear'; danger?: boolean }

/** Wspólny słownik punktów: ten sam na schemacie i na zdjęciach. */
export const HOTSPOTS: HotspotDef[] = [
  { id: 'topClamp', label: 'Górna półka i korki', text: 'Najpierw śruba zaciskowa górnej półki, potem korek lagi.', module: 'forks' },
  { id: 'lowerClamp', label: 'Dolna półka', text: 'Trzyma lagę jak imadło, dopóki nie wyjmiesz koła i błotnika.', module: 'forks' },
  { id: 'forkTube', label: 'Chromowana rura', text: 'Odsłonięta, bez harmonijek. Tu widać przeciek i wżery.', module: 'forks' },
  { id: 'fender', label: 'Żółty błotnik', text: 'Przykręcony do goleni. Zdjęcie go otwiera dojście do uszczelniaczy.', module: 'forks' },
  { id: 'frontAxle', label: 'Oś przednia', text: 'Rusz nakrętkę, gdy koło stoi jeszcze na ziemi.', module: 'forks' },
  { id: 'frontCaliper', label: 'Przedni zacisk', text: 'Po prawej stronie, za golenią.', module: 'pads_front' },
  { id: 'frontMaster', label: 'Zbiorniczek przedni', text: 'Czarny, przy prawej manetce.', module: 'fluid_front' },
  { id: 'exhaust', label: 'Akcesoryjny wydech', text: 'Zasłania tylny zacisk. Pracuj, gdy jest zimny.', danger: true },
  { id: 'lowPipe', label: 'Rura pod silnikiem', text: 'Najniższy punkt motocykla, wygląda na kolektor wydechu. Nigdy nie podpieraj na niej.', danger: true },
  { id: 'rearDisc', label: 'Tylna tarcza', text: 'Nawiercana, widoczna na zdjęciu. Potwierdź ją w dzień.', module: 'pads_rear' },
  { id: 'rearMaster', label: 'Tylny zbiorniczek', text: 'Położenie niepotwierdzone. Szukaj przy prawym secie lub za panelem.', module: 'fluid_rear' },
  { id: 'sideStand', label: 'Stopka boczna', text: 'Jedyna. Stopki centralnej nie ma.' },
  { id: 'rearWheel', label: 'Tylne koło', text: 'Kliny z obu stron, zanim podniesiesz przód.', module: 'forks' },
  { id: 'tank', label: 'Zbiornik', text: 'Osłoń folią przed płynem i narzędziami.' },
  { id: 'tail', label: 'Tylna owiewka', text: 'Osłoń przed płynem z tylnego zbiorniczka.' },
];
export const HOTSPOT_BY_ID = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h]));

export interface PhotoSlot { id: string; file: string; title: string; why: string; dusk?: boolean; hotspots?: Record<string, { x: number; y: number }> }

/** Współrzędne w procentach kadru, odczytane ze zdjęć. Przybliżone, można je poprawić w aplikacji. */
export const PHOTO_SLOTS: PhotoSlot[] = [
  { id: '02', file: '02_bike_left_full_cropped.jpg', title: 'Lewy bok', why: 'Sylwetka, brak stopki centralnej.', hotspots: {
    forkTube: { x: 23.5, y: 66 }, frontAxle: { x: 22, y: 78 }, tank: { x: 40, y: 47 }, rearWheel: { x: 78, y: 82 }, tail: { x: 85, y: 47 } } },
  { id: '03', file: '03_bike_right_full_dusk.jpg', title: 'Prawy bok', why: 'Prawy zacisk, wydech, tylna tarcza.', dusk: true, hotspots: {
    topClamp: { x: 79.5, y: 41 }, forkTube: { x: 83.5, y: 48 }, frontCaliper: { x: 87, y: 64 }, frontMaster: { x: 63, y: 38.5 }, fender: { x: 81, y: 59 },
    exhaust: { x: 39, y: 85.5 }, lowPipe: { x: 57, y: 86.5 }, rearDisc: { x: 22.5, y: 89 }, tank: { x: 65, y: 50 }, tail: { x: 22, y: 62 } } },
  { id: '03b', file: '03b_bike_right_rear_wide_dusk.jpg', title: 'Prawy tył, szeroko', why: 'Położenie tłumika.', dusk: true, hotspots: {
    exhaust: { x: 39, y: 66.5 }, frontCaliper: { x: 68.5, y: 54.5 }, rearWheel: { x: 26, y: 73 } } },
  { id: '03c', file: '03c_bike_front_left_rider_day.jpg', title: 'Przód-lewo', why: 'Chromowane rury, rura pod silnikiem.', hotspots: {
    lowerClamp: { x: 38.5, y: 60.5 }, forkTube: { x: 36.5, y: 65 }, fender: { x: 22, y: 69 }, frontAxle: { x: 28.3, y: 82.5 }, lowPipe: { x: 50, y: 78 }, sideStand: { x: 65, y: 77 } } },
  { id: '01', file: '01_nameplate_model_code.jpg', title: 'Tabliczka znamionowa', why: 'Rozstrzyga kod modelu. Końcówkę VIN możesz zakleić.' },
  { id: '03d', file: '03_bike_right_full_day.jpg', title: 'Prawy bok w dzień', why: 'Zastąpi wieczorne ujęcie.' },
  { id: '04', file: '04_under_engine_exhaust_clearance.jpg', title: 'Spód silnika i rura', why: 'Bez tego nie wybierzesz punktu podparcia.' },
  { id: '05', file: '05_fork_top_triple_clamp.jpg', title: 'Górna półka i korki', why: 'Kształt korka i śruby zaciskowe.' },
  { id: '06', file: '06_fork_lower_clamp_and_seal.jpg', title: 'Dolna półka i uszczelniacz', why: 'Wyciek i stan chromu.' },
  { id: '07', file: '07_fork_bottom_allen_and_axle.jpg', title: 'Spód goleni i oś', why: 'Dojście do dolnej śruby.' },
  { id: '08', file: '08_front_caliper_closeup.jpg', title: 'Prawy zacisk z bliska', why: 'Typ pinu, kształt klocka, odpowietrznik.' },
  { id: '09', file: '09_front_disc_thickness_area.jpg', title: 'MIN. TH. na tarczy', why: 'Minimalna grubość.' },
  { id: '10', file: '10_brake_master_cylinder_cap.jpg', title: 'Wieczko zbiorniczka', why: 'Klasa płynu i łby wkrętów.' },
  { id: '12', file: '12_fuel_system_area_optional.jpg', title: 'Pod bakiem', why: 'Wtrysk czy gaźnik.' },
  { id: '13', file: '13_fork_tube_caliper.jpg', title: 'Suwmiarka na rurze', why: '35 czy 36.' },
  { id: '14', file: '14_rear_brake_disc_caliper_day.jpg', title: 'Tylna tarcza i zacisk', why: 'Potwierdza tarczę z tyłu.' },
  { id: '15', file: '15_rear_brake_fluid_reservoir.jpg', title: 'Tylny zbiorniczek', why: 'Gdzie jest i jaki płyn.' },
];
export const SLOT_BY_ID = Object.fromEntries(PHOTO_SLOTS.map((s) => [s.id, s]));

/**
 * Zdjęcia z dysku trafiają do paczki tylko przy lokalnym buildzie. W publicznym repo ich nie ma,
 * wtedy lista jest pusta i aplikacja prosi o dodanie zdjęcia z telefonu.
 */
const bundled = import.meta.glob('../../sources/my-bike/*.{jpg,jpeg,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const bundledPhoto = (slot: PhotoSlot): string | null =>
  Object.entries(bundled).find(([path]) => path.endsWith(`/${slot.file}`))?.[1] ?? null;
