import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FASTENERS, HOW } from '../src/data/fasteners';
import { MODULES } from '../src/data/procedures';
import { SPECS } from '../src/data/specs';
import { TOOL_ITEMS } from '../src/data/tools';
import { initialState } from '../src/engine/state';
import { buildGuide } from '../src/pdf/guide';
import { Pdf, readFont } from '../src/pdf/writer';
import { framesOf, ring, sideOf, TURNING, wayOf } from '../src/scene/photo';
import { sceneFor } from '../src/scene/steps';

const file = (n: string) => readFont(n, new Uint8Array(readFileSync(new URL(`../src/pdf/fonts/${n}.ttf`, import.meta.url))));
const fonts = { text: file('regular'), bold: file('bold'), head: file('head') };
const latin = (b: Uint8Array) => Buffer.from(b).toString('latin1');

/** Czyta plik tak, jak zrobi to przeglądarka PDF: od tabeli obiektów na końcu. */
function open(bytes: Uint8Array) {
  const s = latin(bytes), x = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(s)![1]); expect(s.slice(x, x + 4)).toBe('xref');
  const n = Number(/^xref\n0 (\d+)\n/.exec(s.slice(x))![1]), at = [...s.slice(x).matchAll(/(\d{10}) 00000 n \n/g)].map((m) => Number(m[1])); expect(at).toHaveLength(n - 1);
  const objs = at.map((o, i) => { expect(s.slice(o).startsWith(`${i + 1} 0 obj\n`)).toBe(true); return s.slice(o, s.indexOf('endobj', o)); });
  const body = (o: string) => { const len = Number(/\/Length (\d+) >>\nstream\n/.exec(o)![1]), from = o.indexOf('stream\n') + 7, raw = Buffer.from(o.slice(from, from + len), 'latin1'); expect(o.slice(from + len).startsWith('\nendstream')).toBe(true); return o.includes('/FlateDecode') ? inflateSync(raw).toString('latin1') : raw.toString('latin1'); };
  const maps = objs.filter((o) => /\/Subtype \/Type0/.test(o)).map((o) => new Map([...body(objs[Number(/\/ToUnicode (\d+)/.exec(o)![1]) - 1]!).matchAll(/^<(\w{4})> <(\w{4})>$/gm)].map((m) => [m[1]!, String.fromCharCode(parseInt(m[2]!, 16))])));
  const text = objs.filter((o) => /\/Type \/Page /.test(o)).map((o) => [...body(objs[Number(/\/Contents (\d+)/.exec(o)![1]) - 1]!).matchAll(/BT \/(text|bold|head) .*? <([0-9a-f]+)> Tj ET/g)].map((m) => m[2]!.match(/.{4}/g)!.map((g) => maps[['text', 'bold', 'head'].indexOf(m[1]!)]!.get(g) ?? '?').join('')).join('\n'));
  return { s, objs, text };
}

describe('generator PDF', () => {
  it('składa poprawny plik z polskim tekstem, który da się skopiować', async () => {
    const pdf = new Pdf(fonts, { title: 'Zażółć', subject: 'gęślą jaźń' }), p = pdf.page(); p.text(40, 40, 'Zażółć gęślą jaźń „w lewo” – 8×10', 'text', 12); p.text(40, 60, 'Śruba', 'head', 20); p.rect(10, 10, 50, 20, { stroke: [0, 0, 0], r: 4 }); pdf.mark('Łożysko', 40);
    const id = pdf.jpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 1, 1); p.image(id, 0, 0, 10, 10);
    const f = open(await pdf.finish()); expect(f.text).toEqual(['Zażółć gęślą jaźń „w lewo” – 8×10\nŚruba']); expect(f.s).toContain('/Lang (pl-PL)'); expect(f.s).toContain('/Filter /DCTDecode');
  });
  it('łamie wiersze w szerokości i nie zostawia pojedynczej litery na końcu', () => {
    const pdf = new Pdf(fonts, { title: '', subject: '' }), rows = pdf.wrap('Odkręć śrubę w lewo i odłóż ją z podkładką w opisanym pojemniku, a potem z drugiej strony zrób to samo.', 'text', 10, 120);
    expect(rows.length).toBeGreaterThan(3); for (const r of rows) { expect(pdf.width(r, 'text', 10)).toBeLessThanOrEqual(120); expect(r).not.toMatch(/(^|[ \u00a0])[aiouwz]$/i); }
    expect(pdf.wrap('0,5 kΩ i 🔧 Ñ', 'text', 10, 300)).toEqual(['0,5 kiloom i\u00a0? N']);
    expect(pdf.wrap('Bardzodługiewyrazyteżmusząsięzmieścić', 'text', 10, 60).length).toBeGreaterThan(1);
  });
  it('czcionka ma każdy znak użyty w instrukcjach', () => {
    const all = [...MODULES.flatMap((m) => [m.title, m.intro, m.shop ?? '', m.basis ?? '', ...m.steps.flatMap((s, i) => [s.title, ...s.body, s.why ?? '', ...(s.confirm ?? []), ...(s.warn ?? []).map((w) => w.text), ...(s.redFlags ?? []).flatMap((f) => [f.label, f.action]), ...sceneFor(m.id, i).scene.tags.map((t) => t.text)])]), ...SPECS.flatMap((s) => [s.label, s.unit, s.best?.text ?? '', s.best?.from ?? '', s.howToConfirm]), ...TOOL_ITEMS.flatMap((t) => [t.label, t.note ?? '']), ...FASTENERS.flatMap((f) => [f.label, f.note ?? '', f.hidden ?? '', ...f.threads.map((t) => t.from)]), ...Object.values(HOW).flatMap((h) => [h.tool, ...h.steps, h.without ?? ''])].join('');
    const gaps = [...new Set(all)].filter((c) => !'\nΩ'.includes(c) && !fonts.text.glyph(c.codePointAt(0)!)); expect(gaps).toEqual([]);
  });
});

describe('klatki do instrukcji', () => {
  it('pokazują każdą etykietę z animacji kroku', () => {
    for (const m of MODULES) m.steps.forEach((s, i) => { const sc = sceneFor(m.id, i).scene, f = framesOf(sc), seen = new Set(f.flatMap((x) => x.tags)); expect(f.length, s.id).toBeGreaterThan(0); expect(f.length, s.id).toBeLessThanOrEqual(8); for (const t of sc.tags) if (t.a < sc.dur) expect(seen.has(t), `${s.id}: ${t.text}`).toBe(true); });
  });
  it('strzałka odkręcania biegnie przeciwnie do wskazówek, patrząc na łeb', () => {
    const o = new THREE.Vector3(), area = (p: THREE.Vector3[], right: THREE.Vector3, up: THREE.Vector3) => p.reduce((s, v, i) => { const n = p[(i + 1) % p.length]!; return s + v.dot(right) * n.dot(up) - n.dot(right) * v.dot(up); }, 0);
    for (const [y, right, up] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]] as const) {
      const Y = new THREE.Vector3(...y), R = new THREE.Vector3(...right), U = new THREE.Vector3(...up);
      expect(area(ring(o, Y, Y, 1, -1), R, U)).toBeGreaterThan(0.5); expect(area(ring(o, Y, Y, 1, 1), R, U)).toBeLessThan(-0.5);
    }
  });
  it('klucz kręci w tę stronę, w którą naprawdę obraca się śruba, a klemy odpina się w lewo', () => {
    for (const m of MODULES) m.steps.forEach((s, i) => { const { scene: sc, before } = sceneFor(m.id, i);
      for (const a of sc.tools) if (TURNING.has(a.tool) && a.mode !== 'still') for (const x of sc.acts) if (x.id === a.on && x.to?.turn !== undefined && x.a >= a.a - 0.01 && x.b <= a.b + 0.01 && x.b > x.a) {
        const way = wayOf(sc, before, { ...a, tool: 'ring', mode: 'still' }, (x.a + x.b) / 2); if (way) expect(way, `${s.id}: ${a.on}`).toBe(a.tool === 'torque' ? 1 : a.dir);
      } });
    const ways = (id: string) => { const m = MODULES.find((q) => q.steps.some((s) => s.id === id))!, { scene: sc, before } = sceneFor(m.id, m.steps.findIndex((s) => s.id === id)); return sc.tools.filter((a) => TURNING.has(a.tool)).map((a) => wayOf(sc, before, a, (a.a + a.b) / 2)); };
    for (const id of ['ba-off', 'wi-battery-out', 'sw-plug', 'fu-safe', 'va-tdc']) expect(new Set(ways(id)), id).toEqual(new Set([-1]));
    for (const id of ['ba-on', 'wi-battery-in', 'se-try']) expect(new Set(ways(id)), id).toEqual(new Set([1]));
    expect(ways('ch-adjust')).toEqual([1, 1, 1, 1]);
  });
  it('każdy rodzaj odkręcania i dokręcania z animacji trafia na obrazek', () => {
    const missing: string[] = [];
    for (const m of MODULES) m.steps.forEach((s, i) => { const { scene: sc } = sceneFor(m.id, i), kind = (a: { tool: string; on: string }) => `${a.tool} ${a.on.replace(/#\d+$/, '').replace(/\d+$/, '')}`, shown = new Set(framesOf(sc).flatMap((f) => f.tools.map(kind)));
      for (const k of new Set(sc.tools.filter((a) => TURNING.has(a.tool)).map(kind))) if (!shown.has(k)) missing.push(`${s.id}: ${k}`); });
    expect(missing).toEqual([]);
  });
  it('śruba od spodu: przód łuku idzie przy odkręcaniu w stronę, w którą naprawdę rusza się klucz', () => {
    // Kamera patrzy od +z. Patrząc od spodu przeciwnie do wskazówek, strona bliższa kamerze przesuwa się w lewo, czyli ku -x.
    const p = ring(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0.1, 1).normalize(), 1, -1), m = p[16]!; expect(m.z).toBeGreaterThan(0.5); expect(p[18]!.x).toBeLessThan(p[14]!.x); expect(sideOf(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1))).toBe('below');
  });
});

describe('instrukcja do wydruku', () => {
  it('bez grafiki 3D ma komplet kroków, narzędzi i ostrzeżeń, a nie ma danych osobowych', async () => {
    const state = initialState(); state.profile.vin = 'RFGTESTVIN0000001'; state.profile.oemModelCode = 'KODTESTOWY'; state.toolSizes.rearAxleNutMm = '22';
    for (const id of ['chain', 'forks', 'engine_out'] as const) {
      const mod = MODULES.find((m) => m.id === id)!, g = await buildGuide({ mod, state, fonts, three: null }), all = open(g.bytes).text.join('\n').replace(/[\n\u00a0]/g, ' '); expect(g.pictures).toBe(0);
      for (const s of mod.steps) { expect(all, s.id).toContain(s.title); for (const w of s.warn ?? []) expect(all).toContain(w.text); for (const b of s.body) expect(all).toContain(b); }
      for (const t of TOOL_ITEMS.filter((t) => t.modules.includes(id))) expect(all).toContain(t.label);
      if (id !== 'forks') expect(all).toContain('klucz 22'); expect(all).not.toContain('RFGTESTVIN'); expect(all).not.toContain('KODTESTOWY');
    }
  });
});
