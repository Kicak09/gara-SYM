import { describe, expect, it } from 'vitest';
import skeleton from '../starter-data/specs-skeleton.json';
import { resolveSpec, SPECS, SPEC_BY_ID, UNVERIFIED_LABEL } from '../src/data/specs';
import { MODULES, BLEED_METHODS } from '../src/data/procedures';
import { CHALLENGES } from '../src/data/challenges';
import { BAG_IDS, TOOL_ITEMS } from '../src/data/tools';
import { MEASUREMENT_BY_ID } from '../src/data/measurements';
import { HOTSPOT_BY_ID, SLOT_BY_ID } from '../src/data/photos';
import type { Spec } from '../src/types';
import { initialState } from '../src/engine/state';

describe('torba', () => {
  it('lista narzędzi każdej pracy wskazuje istniejące pozycje i żadna praca nie zostaje bez narzędzi', () => {
    const ids = new Set(TOOL_ITEMS.map((t) => t.id)); expect(BAG_IDS.filter((x) => !ids.has(x))).toEqual([]);
    expect(MODULES.filter((m) => !TOOL_ITEMS.some((t) => t.modules.includes(m.id))).map((m) => m.id)).toEqual([]);
  });
});

describe('zero halucynacji', () => {
  it('VERIFIED wymaga źródła, UNVERIFIED go nie udaje', () => {
    for (const s of SPECS) {
      if (s.status === 'VERIFIED') expect(s.sourceRef, s.id).toBeTruthy();
      if (s.status === 'UNVERIFIED') expect(s.sourceRef, s.id).toBeNull();
    }
  });

  it('każda niepotwierdzona wartość niesie ostrzeżenie', () => {
    for (const s of SPECS.filter((x) => x.status === 'UNVERIFIED')) {
      const r = resolveSpec(s.id, {});
      expect(r.warning, s.id).toBe(UNVERIFIED_LABEL);
      expect(r.status).toBe('UNVERIFIED');
    }
  });

  it('VERIFIED bez sourceRef spada do UNVERIFIED z ostrzeżeniem', () => {
    const fake: Spec = { ...SPECS[0]!, status: 'VERIFIED', value: '99', sourceRef: null };
    expect(resolveSpec(fake.id, {}, undefined, { [fake.id]: fake }).warning).toBe(UNVERIFIED_LABEL);
    const ok = { ...fake, sourceRef: 'manual.pdf, str. 170' };
    expect(resolveSpec(fake.id, {}, undefined, { [fake.id]: ok })).toMatchObject({ status: 'VERIFIED', warning: null });
    // Laga z innego motocykla: serwisówka Wolfa przestaje być dowodem.
    const origin = { ...initialState().profile.origin, fork: 'changed' as const };
    expect(resolveSpec(fake.id, {}, origin, { [fake.id]: ok })).toMatchObject({ status: 'UNVERIFIED', warning: UNVERIFIED_LABEL });
  });

  it('wpis użytkownika liczy się tylko ze źródłem', () => {
    const id = 'fork_oil_viscosity';
    expect(resolveSpec(id, { [id]: { value: '10', source: ' ', at: '' } }).status).toBe('UNVERIFIED');
    expect(resolveSpec(id, { [id]: { value: '10', source: 'str. 14', at: '' } })).toMatchObject({ status: 'USER_MEASURED', warning: null });
  });

  it('procedury, egzamin i torba nie przemycają liczb technicznych', () => {
    const text = JSON.stringify([MODULES, BLEED_METHODS, CHALLENGES, TOOL_ITEMS]);
    expect(text.match(/\d+(?:[.,]\d+)?\s?(?:Nm|N·m|kgf|ml|cc|mm|W\b|SAE)/g)).toBeNull();
  });

  it('każdy parametr z paczki startowej istnieje w aplikacji (rozdzielone: półki, odpowietrzniki)', () => {
    const split: Record<string, string[]> = {
      torque_triple_clamp_pinch_bolts: ['torque_upper_pinch_bolt', 'torque_lower_pinch_bolt'],
      torque_bleeder_valve: ['torque_front_bleeder', 'torque_rear_bleeder'],
    };
    for (const p of skeleton.parameters) for (const id of split[p.id] ?? [p.id]) expect(SPEC_BY_ID[id], id).toBeDefined();
  });
});

describe('spójność danych', () => {
  it('odwołania w krokach wskazują istniejące rzeczy', () => {
    for (const m of MODULES) {
      const ids = m.steps.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      m.steps.forEach((s, i) => {
        // Poprzednik musi być wcześniej na liście, inaczej procedura się zakleszczy.
        for (const r of s.requires ?? []) expect(ids.slice(0, i), `${s.id} -> ${r}`).toContain(r);
        for (const id of [...(s.specs ?? []), ...(s.needsSpec ?? []).flat()]) expect(SPEC_BY_ID[id], id).toBeDefined();
        for (const id of s.measure ?? []) expect(MEASUREMENT_BY_ID[id], id).toBeDefined();
        for (const id of s.photoSlots ?? []) expect(SLOT_BY_ID[id], id).toBeDefined();
        if (s.visual?.kind === 'bike') for (const id of s.visual.focus) expect(HOTSPOT_BY_ID[id], id).toBeDefined();
        if (s.critical) expect(s.confirm?.length, s.id).toBeGreaterThan(0);
      });
    }
  });

  it('każde pytanie ma dokładnie jedną dobrą odpowiedź', () => {
    for (const c of CHALLENGES) expect(c.options.filter((o) => o.ok), c.id).toHaveLength(1);
    for (const m of MODULES) { expect(CHALLENGES.filter((c) => c.modules.includes(m.id)).length, m.id).toBeGreaterThan(1); expect(TOOL_ITEMS.filter((t) => t.modules.includes(m.id)).length, m.id).toBeGreaterThan(5); }
  });
});
