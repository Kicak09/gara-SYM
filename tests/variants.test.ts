import { describe, expect, it } from 'vitest';
import { PHOTO_ANSWERS, rankVariants, variantFromCode, VARIANTS } from '../src/data/variants';
import { SPEC_BY_ID } from '../src/data/specs';

describe('rozpoznanie wersji', () => {
  it('dla rocznika 2012 i cech ze zdjęć zostają EFI i gaźnikowa, EFI pierwsza', () => {
    const r = rankVariants(PHOTO_ANSWERS);
    expect(r.filter((x) => !x.excluded).map((x) => x.variant.id)).toEqual(['efi', 'carb']);
  });
  it('gaźnik wyklucza EFI mimo tylnej tarczy, bo tył mógł zostać przełożony', () => {
    const r = rankVariants({ ...PHOTO_ANSWERS, fuel: 'carb' });
    expect(r.filter((x) => !x.excluded).map((x) => x.variant.id)).toEqual(['carb']);
  });
  it.each([['PD12A1-6', 'efi'], ['pd12 / a1 / 6', 'efi'], ['PU12E1-6', 'carb'], ['PU12EA-EU', 'l8'], ['SBN L4', 'sbn'], ['SB125Ni', null], ['PD, homologacja e4*2002/24*2482*04', 'efi'], ['PU', null], ['', null]])('kod %s → %s', (code, id) => {
    expect(variantFromCode(code)).toBe(id);
  });
  it('tropy wskazują istniejące parametry', () => {
    for (const v of VARIANTS) for (const id of Object.keys(v.leads)) expect(SPEC_BY_ID[id], id).toBeDefined();
  });
});
