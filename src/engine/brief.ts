import type { AppState, Component, RedFlagEntry } from '../types';
import { VARIANT_BY_ID } from '../data/variants';
import { MODULE_BY_ID } from '../data/procedures';
import { MEASUREMENT_BY_ID, PART_LABELS } from '../data/measurements';
import { COMPONENT_LABELS, SPEC_BY_ID } from '../data/specs';

const REAR_TEXT = {
  disc_visible_verify_in_daylight: 'tarcza widoczna na zdjęciu, niepotwierdzona',
  disc_confirmed: 'tarcza',
  drum_confirmed: 'bęben',
} as const;

function changesLines(state: AppState): string[] {
  const { origin, changesNote } = state.profile;
  const by = (o: string) => (Object.keys(COMPONENT_LABELS) as Component[]).filter((c) => origin[c] === o).map((c) => COMPONENT_LABELS[c].toLowerCase());
  const changed = by('changed'), unknown = by('unknown');
  return [
    'Motocykl był przerabiany, części mogą nie być fabryczne. Dobierać po wymiarze, nie po modelu.',
    ...(changed.length ? [`Zmieniane: ${changed.join('; ')}`] : []),
    ...(unknown.length ? [`Pochodzenie nieznane: ${unknown.join('; ')}`] : []),
    ...(changesNote ? [`Przeróbki: ${changesNote}`] : []),
  ];
}

/** Notatka dla mechanika. Zawiera tylko to, co użytkownik potwierdził, resztę nazywa wprost brakiem. */
export function mechanicBrief(state: AppState, flag: RedFlagEntry | null): string {
  const p = state.profile;
  const lines: string[] = [
    'SYM Wolf 125 SB125Ni, 2012, żółty',
    ...(p.variant ? [`Najbliższa wersja katalogowa: ${VARIANT_BY_ID[p.variant].name}`] : []),
    `Kod typu (tabliczka lub D.2): ${p.oemModelCode || 'jeszcze niesprawdzony'}`,
    ...(p.odometerKm ? [`Przebieg: ${p.odometerKm} km`] : []),
    `Wydech: akcesoryjny, kompletny układ${p.exhaustBrand ? ` (${p.exhaustBrand})` : ''}. Rura biegnie nisko pod silnikiem, nie podpierać na niej.`,
    'Brak stopki centralnej, jest tylko boczna.',
    `Hamulce: przód tarcza, zacisk po prawej. Tył: ${REAR_TEXT[p.rear]}.`,
    ...changesLines(state),
    '',
  ];
  if (flag) {
    const mod = MODULE_BY_ID[flag.moduleId];
    lines.push('PROBLEM', flag.label, ...(flag.note ? [flag.note] : []), `Praca: ${mod.title}`, '');
    const done = mod.steps.filter((s) => state.progress[flag.moduleId].done.includes(s.id)).map((s) => `- ${s.title}`);
    lines.push('CO JUŻ ZROBIONE', ...(done.length ? done : ['- nic, motocykl jest złożony']), '');
  }
  const leak = { unknown: null, none: 'suche', left: 'cieknie lewa', right: 'cieknie prawa', both: 'ciekną obie' }[state.forkLeak];
  if (leak) lines.push(`Lagi: ${leak}`, '');

  const measured = Object.entries(state.measurements).filter(([, m]) => m.value).map(([id, m]) => `- ${MEASUREMENT_BY_ID[id]!.label}: ${m.value} ${MEASUREMENT_BY_ID[id]!.unit}`.trimEnd());
  if (measured.length) lines.push('POMIARY', ...measured, '');
  const specs = Object.entries(state.specOverrides).map(([id, o]) => `- ${SPEC_BY_ID[id]!.label}: ${o.value} ${SPEC_BY_ID[id]!.unit} (źródło: ${o.source})`);
  if (specs.length) lines.push('POTWIERDZONE DANE', ...specs, '');
  const parts = Object.entries(p.parts).filter(([, v]) => v).map(([k, v]) => `- ${PART_LABELS[k as keyof typeof PART_LABELS]}: ${v}`);
  lines.push('MAM CZĘŚCI', ...(parts.length ? parts : ['- jeszcze nic']));
  return lines.join('\n');
}
