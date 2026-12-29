/**
 * Różnice między wersjami Wolfa 125 widoczne na rysunkach i listach części katalogu OemMotorParts (odczyt: grudzień 2026).
 * Szczegóły i numery schematów: docs/OEM_PARTS_COMPARISON.md. To pomoc w rozpoznaniu, nie dowód pochodzenia części.
 */
export type VariantId = 'efi' | 'carb' | 'sbn' | 'l8' | 'classic';
export type FeatureId = 'year' | 'rear' | 'discEdge' | 'fuel' | 'header' | 'wheels';

export interface BikeLook {
  frontSpokes: 'straight' | 'curved' | 'wire';
  rearSpokes: 'straight' | 'curved' | 'wire';
  rear: 'disc' | 'wave' | 'drum';
  header: 'v' | 'flat';
  muffler: 'stock' | 'short';
  body: 'naked' | 'classic';
  centerStand: boolean;
  color: string;
}

export interface Variant {
  id: VariantId;
  name: string;
  years: [number, number];
  summary: string;
  look: BikeLook;
  features: Record<FeatureId, string>;
  /** Trop OEM dla parametru, nadal niepotwierdzony na motocyklu. */
  leads: Record<string, string>;
}

const YELLOW = '#ffc21f';
const naked = { body: 'naked', muffler: 'stock', centerStand: true, color: YELLOW } as const;
const CARB_LEADS = {
  fork_oil_seal_size: '51403-BBA-000, 36×48×11 mm', fork_dust_seal_oem: '51402-BBA-000', front_brake_pads_code: '45105-BBB-000-A',
};

export const VARIANTS: Variant[] = [
  {
    id: 'efi', name: 'Wolf 125 EFI', years: [2011, 2014], summary: 'Wtrysk, tarcza z tyłu, rura załamana w „V” pod silnikiem.',
    look: { ...naked, frontSpokes: 'straight', rearSpokes: 'straight', rear: 'disc', header: 'v' },
    features: { year: '2011–2014', rear: 'disc', discEdge: 'round', fuel: 'efi', header: 'v', wheels: 'straight' },
    leads: {
      fork_oil_seal_size: '91255-B9A-000, nowszy numer 91255-BAA-000. Katalog nie podaje wymiaru.', fork_dust_seal_oem: '91256-BAA-000, nowszy numer 91256-L3A-000',
      front_brake_pads_code: '43108-HMA-000-A, nowszy numer 43108-L1A-000-A', rear_brake_pads_code: '43108-B7A-000-A, nowszy numer 43108-BAA-000-A',
    },
  },
  {
    id: 'carb', name: 'Wolf 125 gaźnikowy', years: [2011, 2013], summary: 'Gaźnik, bęben z tyłu, rura biegnie długo poziomo.',
    look: { ...naked, frontSpokes: 'straight', rearSpokes: 'straight', rear: 'drum', header: 'flat' },
    features: { year: '2011–2013', rear: 'drum', discEdge: 'none', fuel: 'carb', header: 'flat', wheels: 'straight' }, leads: CARB_LEADS,
  },
  {
    id: 'sbn', name: 'Wolf 125 SBN', years: [2014, 2014], summary: 'Jak gaźnikowy, rocznik 2014.',
    look: { ...naked, frontSpokes: 'straight', rearSpokes: 'straight', rear: 'drum', header: 'flat', color: '#c8352c' },
    features: { year: '2014', rear: 'drum', discEdge: 'none', fuel: 'carb', header: 'flat', wheels: 'straight' }, leads: { fork_oil_seal_size: CARB_LEADS.fork_oil_seal_size, fork_dust_seal_oem: CARB_LEADS.fork_dust_seal_oem },
  },
  {
    id: 'l8', name: 'SB125Ni 2018–2020', years: [2018, 2020], summary: 'Falowana tarcza z tyłu, zakrzywione ramiona tylnej felgi.',
    look: { ...naked, frontSpokes: 'straight', rearSpokes: 'curved', rear: 'wave', header: 'flat', color: '#2d63b8' },
    features: { year: '2018–2020', rear: 'disc', discEdge: 'wave', fuel: 'unknown', header: 'flat', wheels: 'curved_rear' }, leads: {},
  },
  {
    id: 'classic', name: 'Wolf 125 Classic', years: [2011, 2011], summary: 'Okrągła lampa, szprychowe koła. Zupełnie inny motocykl.',
    look: { frontSpokes: 'wire', rearSpokes: 'wire', rear: 'drum', header: 'flat', muffler: 'stock', body: 'classic', centerStand: true, color: '#7d2a24' },
    features: { year: '2011', rear: 'drum', discEdge: 'none', fuel: 'unknown', header: 'flat', wheels: 'wire' }, leads: {},
  },
];
export const VARIANT_BY_ID = Object.fromEntries(VARIANTS.map((v) => [v.id, v])) as Record<VariantId, Variant>;

/** Wygląd egzemplarza odczytany z czterech zdjęć w paczce. */
export const MY_LOOK: BikeLook = { ...naked, centerStand: false, muffler: 'short', frontSpokes: 'curved', rearSpokes: 'curved', rear: 'disc', header: 'v' };
export const MY_YEAR = 2012;

export type Answers = Partial<Record<FeatureId, string>>;
export const FEATURES: { id: FeatureId; label: string; hint?: string; options: { id: string; label: string }[]; swappable: boolean }[] = [
  { id: 'rear', label: 'Tylny hamulec', swappable: true, options: [{ id: 'disc', label: 'Tarcza' }, { id: 'drum', label: 'Bęben' }] },
  { id: 'discEdge', label: 'Brzeg tylnej tarczy', swappable: true, options: [{ id: 'round', label: 'Okrągły' }, { id: 'wave', label: 'Falowany' }] },
  { id: 'header', label: 'Rura pod silnikiem', swappable: true, options: [{ id: 'v', label: 'Załamana w „V”' }, { id: 'flat', label: 'Długo pozioma' }] },
  { id: 'wheels', label: 'Ramiona felg', swappable: true, options: [{ id: 'curved', label: 'Zakrzywione' }, { id: 'straight', label: 'Proste' }, { id: 'wire', label: 'Szprychy' }] },
  { id: 'fuel', label: 'Zasilanie', hint: 'Ssanie i kranik paliwa oznaczają gaźnik. Buczenie pompy po włączeniu zapłonu oznacza wtrysk.', swappable: false, options: [{ id: 'efi', label: 'Wtrysk' }, { id: 'carb', label: 'Gaźnik' }] },
];
/** Odpowiedzi odczytane ze zdjęć. Zasilania na zdjęciach nie widać. */
export const PHOTO_ANSWERS: Answers = { year: String(MY_YEAR), rear: 'disc', discEdge: 'round', header: 'v', wheels: 'curved' };

/**
 * Kody typu z tabliczki albo pola D.2 w dowodzie. PU12E i PU12EA potwierdza OemMotorParts,
 * pozostałe pochodzą z docs/MODEL_DOSSIER_SB125NI.md. Kolejność ma znaczenie: dłuższy kod pierwszy.
 */
const TYPE_CODES: [string, VariantId][] = [['PU12EA', 'l8'], ['PU12E', 'carb'], ['PD12A', 'efi'], ['SBNL4', 'sbn'], ['PA12B', 'classic']];
export function variantFromCode(code: string): VariantId | null {
  const c = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  // Dowód podaje czasem sam początek kodu. PD ma tylko EFI, a PU dwie wersje, więc samo PU nie rozstrzyga.
  return TYPE_CODES.find(([k]) => c.includes(k))?.[1] ?? (c.startsWith('PD') ? 'efi' : null);
}

export function cleanAnswers(raw: Record<string, unknown>): Answers {
  return Object.fromEntries(FEATURES.filter((f) => f.id !== 'fuel').flatMap((f) => {
    const o = f.options.find((x) => x.id === raw[f.id]);
    return o ? [[f.id, o.id]] : [];
  }));
}

export type Match = 'yes' | 'no' | 'unknown';
export function compare(v: Variant, answers: Answers, id: FeatureId): Match {
  const a = answers[id];
  if (!a) return 'unknown';
  if (id === 'year') return Number(a) >= v.years[0] && Number(a) <= v.years[1] ? 'yes' : 'no';
  const f = v.features[id];
  if (f === 'unknown' || f === 'none') return 'unknown';
  if (f === 'curved_rear') return a === 'curved' ? 'unknown' : 'no';
  return f === a ? 'yes' : 'no';
}

/** Rocznik i zasilanie trudno zmienić, więc rozstrzygają. Reszta to części, które ktoś mógł przełożyć. */
export function rankVariants(answers: Answers): { variant: Variant; excluded: boolean; yes: number; no: number }[] {
  const ids: FeatureId[] = ['year', ...FEATURES.map((f) => f.id)];
  return VARIANTS.map((variant) => {
    const m = ids.map((id) => [id, compare(variant, answers, id)] as const);
    return {
      variant, yes: m.filter(([, r]) => r === 'yes').length, no: m.filter(([, r]) => r === 'no').length,
      excluded: m.some(([id, r]) => r === 'no' && (id === 'year' || id === 'fuel')) || variant.look.body === 'classic',
    };
  }).sort((a, b) => Number(a.excluded) - Number(b.excluded) || b.yes - b.no - (a.yes - a.no));
}
