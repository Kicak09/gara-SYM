import { ADDONS, ADDON_BY_ID } from '../data/addons';

/** Włącza albo wyłącza dodatek. Pilnuje wspólnego miejsca montażu i części, na których inna się trzyma. */
export function toggleAddon(list: string[], id: string): string[] {
  const a = ADDON_BY_ID[id];
  if (!a) return list;
  if (list.includes(id)) return list.filter((x) => x !== id && ADDON_BY_ID[x]?.needs !== id);
  const base = a.needs && !list.includes(a.needs) ? toggleAddon(list, a.needs) : list;
  const gone = base.filter((x) => a.slot && ADDON_BY_ID[x]?.slot === a.slot);
  return [...base.filter((x) => !gone.includes(x) && !gone.includes(ADDON_BY_ID[x]?.needs ?? '')), id];
}
/** Lista z zapisu lub pliku: tylko znane dodatki, bez konfliktów. */
export function cleanAddons(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const want = new Set(raw.filter((x): x is string => typeof x === 'string'));
  return ADDONS.filter((a) => want.has(a.id)).reduce<string[]>((l, a) => (l.includes(a.id) ? l : toggleAddon(l, a.id)), []);
}
/** Węzły modelu 3D do pokazania i schowania. */
export function wearing(list: string[]): { on: string[]; off: string[] } {
  const items = list.flatMap((id) => ADDON_BY_ID[id] ?? []);
  return { on: [...new Set(items.flatMap((a) => a.on))], off: [...new Set(items.flatMap((a) => a.off ?? []))] };
}
