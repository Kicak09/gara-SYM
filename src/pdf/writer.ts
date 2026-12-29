/** Mały generator PDF: strony, tekst z osadzoną czcionką, zdjęcia JPEG i proste rysunki. Działa bez sieci. Miara: punkty, początek w lewym górnym rogu. */
export type Rgb = [number, number, number];
export interface Font { name: string; bytes: Uint8Array; upm: number; ascent: number; descent: number; box: number[]; glyph: (cp: number) => number; adv: (g: number) => number; glyphs: number }
export type FontKey = 'text' | 'bold' | 'head';
export type P2 = [number, number];
interface Paint { fill?: Rgb; stroke?: Rgb; w?: number }

/** Czyta z pliku TTF tylko to, co potrzebne do złożenia tekstu. */
export function readFont(name: string, bytes: Uint8Array): Font {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), at: Record<string, number> = {};
  for (let i = 0; i < v.getUint16(4); i++) { const o = 12 + i * 16; at[String.fromCharCode(...bytes.subarray(o, o + 4))] = v.getUint32(o + 8); }
  const { head, hhea, hmtx, maxp, cmap } = at as Record<'head' | 'hhea' | 'hmtx' | 'maxp' | 'cmap', number>, map = new Map<number, number>();
  for (let i = 0; i < v.getUint16(cmap + 2); i++) {
    const s = cmap + v.getUint32(cmap + 8 + i * 8); if (v.getUint16(s) !== 4) continue;
    const n = v.getUint16(s + 6) / 2, end = s + 14, start = end + n * 2 + 2, delta = start + n * 2, range = delta + n * 2;
    for (let k = 0; k < n; k++) for (let c = v.getUint16(start + k * 2); c <= v.getUint16(end + k * 2) && c < 0xffff; c++) {
      const r = v.getUint16(range + k * 2), g = r ? v.getUint16(range + k * 2 + r + (c - v.getUint16(start + k * 2)) * 2) : c;
      if (g) map.set(c, (g + v.getUint16(delta + k * 2)) & 0xffff);
    }
  }
  const nH = v.getUint16(hhea + 34), adv = (g: number) => v.getUint16(hmtx + Math.min(g, nH - 1) * 4);
  return { name, bytes, upm: v.getUint16(head + 18), ascent: v.getInt16(hhea + 4), descent: v.getInt16(hhea + 6), box: [36, 38, 40, 42].map((o) => v.getInt16(head + o)), glyph: (c) => map.get(c) ?? 0, adv, glyphs: v.getUint16(maxp + 4) };
}

const n2 = (x: number) => (Math.round(x * 100) / 100).toString(), hex4 = (x: number) => x.toString(16).padStart(4, '0');
const rgb = (c: Rgb) => c.map((x) => n2(x)).join(' ');
const utf16 = (s: string) => `<feff${[...s].flatMap((c) => c.split('')).map((c) => hex4(c.charCodeAt(0))).join('')}>`;
const enc = new TextEncoder();
/** Zamienia znaki, których nie ma w czcionce: om na słowo, obce litery na łacińskie, resztę na pytajnik. */
const plain = (s: string, f: Font) => [...s.replace(/k[ΩΩ]/g, 'kiloom').replace(/[ΩΩ]/g, 'om').replace(/\s/g, (c) => (c === '\u00a0' ? c : ' '))].map((c) => (f.glyph(c.codePointAt(0)!) ? c : [...c.normalize('NFD')].filter((x) => f.glyph(x.codePointAt(0)!)).join('') || '?')).join('');

async function deflate(b: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === 'undefined') return null;
  return new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
}

export class Page {
  ops: string[] = [];
  images = new Set<number>();
  constructor(readonly doc: Pdf) {}
  private y(v: number) { return n2(this.doc.h - v); }
  private paint(o: Paint) { this.ops.push(`${o.fill ? `${rgb(o.fill)} rg ` : ''}${o.stroke ? `${rgb(o.stroke)} RG ${n2(o.w ?? 1)} w 1 J 1 j ` : ''}`.trim()); return o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'; }
  /** `y` to linia pisma. */
  text(x: number, y: number, s: string, font: FontKey, size: number, color: Rgb = [0.08, 0.09, 0.1]): void {
    const f = this.doc.fonts[font], used = this.doc.used[font]; let h = '';
    for (const c of plain(s, f)) { const cp = c.codePointAt(0)!, g = f.glyph(cp); used.set(g, cp); h += hex4(g); }
    if (h) this.ops.push(`BT /${font} ${n2(size)} Tf ${rgb(color)} rg 1 0 0 1 ${n2(x)} ${this.y(y)} Tm <${h}> Tj ET`);
  }
  rect(x: number, y: number, w: number, h: number, o: Paint & { r?: number }): void {
    const e = this.paint(o), r = Math.min(o.r ?? 0, w / 2, h / 2);
    if (!r) { this.ops.push(`${n2(x)} ${this.y(y + h)} ${n2(w)} ${n2(h)} re ${e}`); return; }
    const k = r * 0.4477, p = (a: number, b: number) => `${n2(a)} ${this.y(b)}`, X = x + w, Y = y + h;
    this.ops.push(`${p(x + r, y)} m ${p(X - r, y)} l ${p(X - k, y)} ${p(X, y + k)} ${p(X, y + r)} c ${p(X, Y - r)} l ${p(X, Y - k)} ${p(X - k, Y)} ${p(X - r, Y)} c ${p(x + r, Y)} l ${p(x + k, Y)} ${p(x, Y - k)} ${p(x, Y - r)} c ${p(x, y + r)} l ${p(x, y + k)} ${p(x + k, y)} ${p(x + r, y)} c h ${e}`);
  }
  circle(x: number, y: number, r: number, o: Paint): void { this.rect(x - r, y - r, 2 * r, 2 * r, { ...o, r }); }
  path(pts: P2[], o: Paint & { close?: boolean }): void {
    if (pts.length < 2) return; const e = this.paint(o);
    this.ops.push(`${pts.map(([x, y], i) => `${n2(x)} ${this.y(y)} ${i ? 'l' : 'm'}`).join(' ')}${o.close || o.fill ? ' h' : ''} ${e}`);
  }
  /** Zdjęcie z zaokrąglonymi rogami. */
  image(id: number, x: number, y: number, w: number, h: number): void { this.images.add(id); this.ops.push(`q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${this.y(y + h)} cm /im${id} Do Q`); }
  /** Rysuje tylko wewnątrz prostokąta. */
  clip(x: number, y: number, w: number, h: number, draw: () => void): void { this.ops.push(`q ${n2(x)} ${this.y(y + h)} ${n2(w)} ${n2(h)} re W n`); draw(); this.ops.push('Q'); }
}

export class Pdf {
  readonly w = 595.28; readonly h = 841.89;
  pages: Page[] = [];
  used: Record<FontKey, Map<number, number>> = { text: new Map(), bold: new Map(), head: new Map() };
  private jpegs: { bytes: Uint8Array; w: number; h: number }[] = [];
  private marks: { title: string; page: number; y: number }[] = [];
  constructor(readonly fonts: Record<FontKey, Font>, private meta: { title: string; subject: string }) {}
  page(): Page { const p = new Page(this); this.pages.push(p); return p; }
  jpeg(bytes: Uint8Array, w: number, h: number): number { return this.jpegs.push({ bytes, w, h }) - 1; }
  /** Zakładka w spisie treści czytnika. */
  mark(title: string, y: number): void { this.marks.push({ title, page: this.pages.length - 1, y }); }
  width(s: string, font: FontKey, size: number): number { const f = this.fonts[font]; let w = 0; for (const c of plain(s, f)) w += f.adv(f.glyph(c.codePointAt(0)!)); return (w * size) / f.upm; }
  /** Dzieli tekst na wiersze. Nie zostawia pojedynczej litery („w”, „z”, „i”) na końcu wiersza. */
  wrap(s: string, font: FontKey, size: number, max: number): string[] {
    const words = plain(s, this.fonts[font]).trim().split(/ +/), glued: string[] = [];
    words.forEach((w, i) => { const prev = words[i - 1]; if (prev && /^[„(]?[aiouwzAIOUWZ]$/.test(prev) && glued.length) glued[glued.length - 1] += `\u00a0${w}`; else glued.push(w); });
    const out: string[] = []; let cur = '';
    for (let w of glued) {
      if (cur && this.width(`${cur} ${w}`, font, size) <= max) { cur += ` ${w}`; continue; }
      if (cur) out.push(cur);
      while (this.width(w, font, size) > max && w.length > 1) { let n = w.length; while (n > 1 && this.width(w.slice(0, n), font, size) > max) n--; out.push(w.slice(0, n)); w = w.slice(n); }
      cur = w;
    }
    if (cur) out.push(cur); return out;
  }

  async finish(): Promise<Uint8Array> {
    const parts: Uint8Array[] = [], at: number[] = []; let size = 0, id = 0;
    const push = (b: Uint8Array | string) => { const x = typeof b === 'string' ? enc.encode(b) : b; parts.push(x); size += x.length; };
    const alloc = () => ++id, begin = (n: number) => { at[n] = size; push(`${n} 0 obj\n`); }, obj = (n: number, body: string) => { begin(n); push(`${body}\nendobj\n`); };
    const stream = async (n: number, dict: string, b: Uint8Array, pack = true) => { const z = pack ? await deflate(b) : null, d = z ?? b; begin(n); push(`<< ${dict}${z ? ' /Filter /FlateDecode' : ''} /Length ${d.length} >>\nstream\n`); push(d); push('\nendstream\nendobj\n'); };
    push('%PDF-1.7\n'); push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
    const cat = alloc(), tree = alloc(), info = alloc(), res = alloc(), fontIds: Partial<Record<FontKey, number>> = {}, imgIds = this.jpegs.map(() => alloc()), pageIds = this.pages.map(() => [alloc(), alloc()] as const);
    for (const [i, j] of this.jpegs.entries()) await stream(imgIds[i]!, `/Type /XObject /Subtype /Image /Width ${j.w} /Height ${j.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, j.bytes, false);
    for (const k of ['text', 'bold', 'head'] as const) {
      const f = this.fonts[k], s = (x: number) => Math.round((x * 1000) / f.upm), [t0, cid, desc, file, uni] = [alloc(), alloc(), alloc(), alloc(), alloc()]; fontIds[k] = t0;
      const used = [...this.used[k]].filter(([g]) => g).sort((a, b) => a[0] - b[0]);
      obj(t0, `<< /Type /Font /Subtype /Type0 /BaseFont /${f.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${uni} 0 R >>`);
      obj(cid, `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${f.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 500 /W [${used.map(([g]) => `${g} [${s(f.adv(g))}]`).join(' ')}] >>`);
      obj(desc, `<< /Type /FontDescriptor /FontName /${f.name} /Flags 32 /FontBBox [${f.box.map(s).join(' ')}] /ItalicAngle 0 /Ascent ${s(f.ascent)} /Descent ${s(f.descent)} /CapHeight 700 /StemV 90 /FontFile2 ${file} 0 R >>`);
      await stream(file, `/Length1 ${f.bytes.length}`, f.bytes);
      const rows: string[] = []; for (let i = 0; i < used.length; i += 100) { const r = used.slice(i, i + 100); rows.push(`${r.length} beginbfchar\n${r.map(([g, c]) => `<${hex4(g)}> <${hex4(c)}>`).join('\n')}\nendbfchar`); }
      await stream(uni, '', enc.encode(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <ffff>\nendcodespacerange\n${rows.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
    }
    obj(res, `<< /Font << ${(['text', 'bold', 'head'] as const).map((k) => `/${k} ${fontIds[k]} 0 R`).join(' ')} >> /XObject << ${imgIds.map((n, i) => `/im${i} ${n} 0 R`).join(' ')} >> >>`);
    for (const [i, p] of this.pages.entries()) { const [a, b] = pageIds[i]!; obj(a, `<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${this.w} ${this.h}] /Resources ${res} 0 R /Contents ${b} 0 R >>`); await stream(b, '', enc.encode(p.ops.join('\n'))); }
    obj(tree, `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(([a]) => `${a} 0 R`).join(' ')}] >>`);
    let outline = '';
    if (this.marks.length) {
      const root = alloc(), ids = this.marks.map(() => alloc()); outline = ` /Outlines ${root} 0 R`;
      obj(root, `<< /Type /Outlines /First ${ids[0]} 0 R /Last ${ids.at(-1)} 0 R /Count ${ids.length} >>`);
      this.marks.forEach((m, i) => obj(ids[i]!, `<< /Title ${utf16(m.title)} /Parent ${root} 0 R${i ? ` /Prev ${ids[i - 1]} 0 R` : ''}${i < ids.length - 1 ? ` /Next ${ids[i + 1]} 0 R` : ''} /Dest [${pageIds[m.page]![0]} 0 R /XYZ 0 ${n2(this.h - m.y)} null] >>`));
    }
    obj(info, `<< /Title ${utf16(this.meta.title)} /Subject ${utf16(this.meta.subject)} /Producer ${utf16('Wirtualny garaż')} >>`);
    obj(cat, `<< /Type /Catalog /Pages ${tree} 0 R /Lang (pl-PL) /ViewerPreferences << /DisplayDocTitle true >>${outline} >>`);
    const x = size; push(`xref\n0 ${id + 1}\n0000000000 65535 f \n${Array.from({ length: id }, (_, i) => `${String(at[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${id + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF\n`);
    const out = new Uint8Array(size); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
  }
}
