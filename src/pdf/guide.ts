import type { AppState, ModuleDef, Step } from '../types';
import { HOW, DRIVES, shortName, sizeLeads, sizeText, toolFor, type Drive, type Fastener } from '../data/fasteners';
import { MEASUREMENT_BY_ID } from '../data/measurements';
import { BLEED_METHODS, STAGE_LABEL } from '../data/procedures';
import { resolveSpec } from '../data/specs';
import type { ToolItem } from '../data/tools';
import { prepare, stepOfMeasure } from '../engine/prepare';
import { moduleNotice } from '../engine/rules';
import type * as Scene3D from '../scene';
import { TURNING, type Frame, type P2, type Shot } from '../scene/photo';
import type { Stage } from '../scene/stage';
import { Page, Pdf, type Font, type FontKey, type Rgb } from './writer';

const INK: Rgb = [0.09, 0.1, 0.11], SOFT: Rgb = [0.36, 0.38, 0.41], LINE: Rgb = [0.8, 0.82, 0.84], WHITE: Rgb = [1, 1, 1];
const WOLF: Rgb = [1, 0.76, 0.12], MOVE: Rgb = [0.04, 0.4, 0.86], WARN: Rgb = [0.67, 0.36, 0], STOP: Rgb = [0.76, 0.1, 0.08], OK: Rgb = [0.05, 0.47, 0.24];
const TONE: Record<Shot['tags'][number]['tone'], Rgb> = { info: [0.9, 0.62, 0], stop: STOP, ok: OK };
const L = 42, R = 595.28 - 42, W = R - L, TOP = 46, BOTTOM = 841.89 - 52, GAP = 12;
/** Regulatory i pierścienie: obraca się je w obie strony, więc „odkręć” byłoby mylące. */
const ADJUST = new Set(['throttleAdjuster', 'clutchAdjuster', 'shockPreloadRing', 'chainAdjusterMm', 'stopSwitchNut', 'tappetNut']);
export const PHOTO = { w: 880, h: 660 };

interface Block { h: number; draw: (p: Page, x: number, y: number) => void; after?: number }
export interface GuideInput {
  mod: ModuleDef; state: AppState; fonts: Record<FontKey, Font>;
  /** Bez karty graficznej powstaje sama instrukcja tekstowa. */
  three: { stage: Stage; lib: typeof Scene3D } | null;
  onProgress?: (done: number, total: number, title: string) => void; signal?: AbortSignal;
}
export interface Guide { bytes: Uint8Array; pages: number; pictures: number }

const span = (m: Shot['moves'][number]) => Math.hypot(m.to[0] - m.from[0], (m.to[1] - m.from[1]) * 0.75);
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Składa instrukcję jednej pracy: przygotowanie, dobór kluczy i każdy krok w obrazkach z modelu 3D. */
export async function buildGuide({ mod, state, fonts, three, onProgress, signal }: GuideInput): Promise<Guide> {
  const pdf = new Pdf(fonts, { title: `${mod.title}: instrukcja obrazkowa`, subject: 'SYM Wolf 125 (SB125Ni), 2012' });
  const prep = prepare(mod.id), notice = moduleNotice(state, mod.id), known = prep.fasteners.filter((f) => state.toolSizes[f.key]), unknown = prep.fasteners.filter((f) => !state.toolSizes[f.key]);
  let page = pdf.page(), y = TOP, pictures = 0;
  const room = () => BOTTOM - y, next = () => { page = pdf.page(); y = TOP; }, need = (h: number) => { if (h > room() && y > TOP + 1) next(); };
  const put = (b: Block) => { need(b.h); b.draw(page, L, y); y += b.h + (b.after ?? 6); };

  /* ---------- klocki tekstu ---------- */
  const text = (s: string, w = W, o: { font?: FontKey; size?: number; color?: Rgb; lead?: number; after?: number; indent?: number } = {}): Block => {
    const font = o.font ?? 'text', size = o.size ?? 10.5, lead = o.lead ?? size * 1.36, dx = o.indent ?? 0, rows = pdf.wrap(s, font, size, w - dx);
    return { h: rows.length * lead, after: o.after ?? 5, draw: (p, x, yy) => rows.forEach((r, i) => p.text(x + dx, yy + size * 0.95 + i * lead, r, font, size, o.color ?? INK)) };
  };
  const group = (bs: Block[], after = 6): Block => ({ h: bs.reduce((s, b, i) => s + b.h + (i < bs.length - 1 ? b.after ?? 5 : 0), 0), after, draw: (p, x, yy) => { for (const b of bs) { b.draw(p, x, yy); yy += b.h + (b.after ?? 5); } } });
  /** Nagłówek nie zostaje sam na dole strony: idzie razem z pierwszą pozycją. */
  const titled = (h: Block, [first, ...rest]: Block[]): Block[] => [group([h, first!], first!.after), ...rest];
  const head = (s: string, size = 17, w = W): Block => text(s, w, { font: 'head', size, lead: size * 1.18, after: 6 });
  const numbered = (n: number, s: string, w: number): Block => { const b = text(s, w, { indent: 17 }); return { ...b, after: 5, draw: (p, x, yy) => { p.text(x, yy + 10, String(n), 'bold', 10.5, WARN); b.draw(p, x, yy); } }; };
  const box = (s: string, w: number, sub: { t: string; c?: Rgb }[] = [], size = 10.5): Block => {
    const b = group([text(s, w - 19, { size, after: 1.5 }), ...sub.map((q) => text(q.t, w - 19, { size: 9, color: q.c ?? SOFT, after: 1.5 }))]);
    return { h: Math.max(13, b.h), after: 6, draw: (p, x, yy) => { p.rect(x + 0.5, yy + 1, 10.5, 10.5, { stroke: SOFT, w: 0.9, r: 1.5 }); b.draw(p, x + 19, yy); } };
  };
  const note = (s: string, tone: 'warn' | 'stop', w: number): Block => {
    const b = text(s, w - 24, { font: 'bold', size: 10, color: tone === 'stop' ? STOP : WARN });
    return { h: b.h + 13, after: 8, draw: (p, x, yy) => { p.rect(x, yy, w, b.h + 13, { fill: tone === 'stop' ? [1, 0.93, 0.92] : [1, 0.955, 0.86], r: 4 }); b.draw(p, x + 12, yy + 6.5); } };
  };
  const blank = (label: string, unit: string, w: number, value: string | null = null): Block => {
    const b = text(label, w - 128, { size: 10 });
    return { h: Math.max(b.h, 16), after: 7, draw: (p, x, yy) => {
      b.draw(p, x, yy);
      if (value) { const t = unit ? `${value} ${unit}` : value; p.text(x + w - pdf.width(t, 'bold', 10.5), yy + 10, t, 'bold', 10.5, OK); return; }
      p.path([[x + w - 116, yy + 12], [x + w - (unit ? 6 + pdf.width(unit, 'text', 9) : 0), yy + 12]], { stroke: SOFT, w: 0.7 }); if (unit) p.text(x + w - pdf.width(unit, 'text', 9), yy + 10.5, unit, 'text', 9, SOFT);
    } };
  };
  /** Nagłówek nigdy nie zostaje sam na dole strony. */
  const section = (title: string, first: number, mark = true) => { if (y > TOP + 1) y += 10; need(26 + first); if (mark) pdf.mark(title, y); put(head(title)); };
  const columns = (bs: Block[], n = 2) => { const w = (W - (n - 1) * 18) / n; for (let i = 0; i < bs.length; i += n) { const row = bs.slice(i, i + n), h = Math.max(...row.map((b) => b.h)); need(h); row.forEach((b, k) => b.draw(page, L + k * (w + 18), y)); y += h + 6; } };
  const colW = (W - 18) / 2;

  /* ---------- obrazki ---------- */
  const pill = (p: Page, shot: Shot, x: number, yy: number, w: number, h: number, size: number) => {
    const at = (q: P2): P2 => [x + q[0] * w, yy + q[1] * h], taken: { x: number; y: number; w: number; h: number }[] = [];
    const arrow = (pts: P2[], both = false) => {
      const tip = (a: P2, b: P2, k: number): P2[] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [[b[0] + u[0] * k, b[1] + u[1] * k], [b[0] - u[1] * k * 0.62, b[1] + u[0] * k * 0.62], [b[0] + u[1] * k * 0.62, b[1] - u[0] * k * 0.62]]; };
      const a = pts.at(-3) ?? pts[0]!, b = pts.at(-1)!, c = pts[2] ?? pts.at(-1)!, d = pts[0]!;
      p.path(pts, { stroke: WHITE, w: 5 }); p.path(tip(a, b, 9.5), { fill: WHITE, stroke: WHITE, w: 2.4, close: true }); if (both) p.path(tip(c, d, 9.5), { fill: WHITE, stroke: WHITE, w: 2.4, close: true });
      p.path(pts, { stroke: MOVE, w: 2.6 }); p.path(tip(a, b, 9.5), { fill: MOVE, close: true }); if (both) p.path(tip(c, d, 9.5), { fill: MOVE, close: true });
    };
    let drawn = 0;
    for (const m of shot.moves) {
      const a = at(m.from), b = at(m.to), len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 14 || drawn > 2) continue; drawn++;
      // Długi ruch pokazuje się w skrócie: od początku drogi, a gdy początek jest poza kadrem, przy jej końcu.
      const k = Math.min(1, (w * 0.36) / len), inside = Math.min(...m.from) > 0.02 && Math.max(...m.from) < 0.98, s: P2 = inside ? a : [b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k], e: P2 = inside ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : b;
      arrow([s, [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2], e], m.both);
    }
    for (const t of shot.turns) if (t.pts.length) arrow(t.pts.map(at));
    for (const t of [...shot.tags].sort((a, b) => a.at[1] - b.at[1])) {
      const [tx, ty] = at(t.at); if (t.at[0] < -0.04 || t.at[0] > 1.04 || t.at[1] < -0.04 || t.at[1] > 1.04) continue;
      const rows = pdf.wrap(t.text, 'bold', size, w * 0.46), bw = Math.max(...rows.map((r) => pdf.width(r, 'bold', size))) + 11, bh = rows.length * size * 1.2 + 6.5, right = t.at[0] < 0.55;
      let bx = right ? tx + 15 : tx - 15 - bw, by = ty - bh - 11; bx = Math.max(x + 4, Math.min(x + w - bw - 4, bx)); by = Math.max(yy + 4, Math.min(yy + h - bh - 4, by));
      for (let i = 0; i < 12; i++) { const c = taken.find((q) => bx < q.x + q.w + 3 && bx + bw + 3 > q.x && by < q.y + q.h + 3 && by + bh + 3 > q.y); if (!c) break; by = c.y + c.h + 4; }
      taken.push({ x: bx, y: by, w: bw, h: bh });
      const end: P2 = [Math.max(bx, Math.min(bx + bw, tx)), Math.max(by, Math.min(by + bh, ty))];
      p.path([[tx, ty], end], { stroke: WHITE, w: 2.6 }); p.path([[tx, ty], end], { stroke: TONE[t.tone], w: 1.3 }); p.circle(tx, ty, 3, { fill: TONE[t.tone], stroke: WHITE, w: 0.9 });
      p.rect(bx, by, bw, bh, { fill: WHITE, stroke: TONE[t.tone], w: 1.1, r: 3.5 }); rows.forEach((r, i) => p.text(bx + 5.5, by + 3 + size * 0.95 + i * size * 1.2, r, 'bold', size));
    }
  };
  const picture = (shot: Shot, w: number, o: { n?: number; caption?: string[]; size?: number } = {}): Block => {
    const id = pdf.jpeg(shot.jpeg, shot.w, shot.h), h = (w * shot.h) / shot.w, size = 8.6, rows = (o.caption ?? []).flatMap((c) => pdf.wrap(c, 'text', size, w)); pictures++;
    return { h: h + (rows.length ? 4 + rows.length * size * 1.28 : 0), after: 10, draw: (p, x, yy) => {
      p.clip(x, yy, w, h, () => { p.image(id, x, yy, w, h); pill(p, shot, x, yy, w, h, o.size ?? 8.2); }); p.rect(x, yy, w, h, { stroke: LINE, w: 0.7 });
      if (o.n) { p.circle(x + 12, yy + h - 12, 8, { fill: INK }); const s = String(o.n); p.text(x + 12 - pdf.width(s, 'bold', 9) / 2, yy + h - 8.8, s, 'bold', 9, WHITE); }
      rows.forEach((r, i) => p.text(x, yy + h + 4 + size * 0.95 + i * size * 1.28, r, 'text', size, SOFT));
    } };
  };
  const turnText = (f: Frame, shot: Shot): string[] => {
    const out = new Set<string>(), turning = f.tools.filter((a) => TURNING.has(a.tool));
    for (const [i, a] of turning.entries()) {
      const x = three!.lib.fastenerAt(a); if (!x) continue; const { side, way } = shot.turns[i]!, seen = side === 'below' ? ', patrząc od spodu' : side === 'back' ? ', patrząc od strony łba' : ''; const v = state.toolSizes[x.key], size = v ? sizeText(x, v) : 'rozmiar do zmierzenia', name = low(shortName(x));
      out.add(a.tool === 'torque' ? `Dociągnij kluczem dynamometrycznym: ${name}, ${size}` : !way ? `Klucz na miejscu: ${name}, ${size}` : ADJUST.has(x.key) || (x.key === 'flywheelNut' && mod.id === 'valves') ? `Obracaj w ${way < 0 ? 'lewo' : 'prawo'}${seen}: ${name}, ${size}` : `${way < 0 ? 'Odkręć w lewo' : 'Dokręć w prawo'}${seen}: ${name}, ${size}`);
    }
    return [...out];
  };

  /* ---------- plan zdjęć ---------- */
  const studio = three?.stage.studio(PHOTO.w, PHOTO.h) ?? null;
  // Przerwanie oddaje scenę natychmiast, zanim inny ekran zacznie jej używać.
  if (studio) signal?.addEventListener('abort', studio.close, { once: true });
  const plan = three ? mod.steps.map((_, i) => { const s = three.lib.sceneFor(mod.id, i); return { ...s, frames: three.lib.framesOf(s.scene) }; }) : [];
  const total = plan.reduce((n, p) => n + p.frames.length, 0) + (three ? unknown.length + 1 : 0); let done = 0;
  const shoot = async (...a: Parameters<NonNullable<typeof studio>['shoot']>) => { signal?.throwIfAborted(); const s = await studio!.shoot(...a); await new Promise((r) => setTimeout(r)); signal?.throwIfAborted(); return s; };
  const tick = (title: string) => onProgress?.(++done, total, title);

  try {
    /* ---------- strona tytułowa ---------- */
    page.rect(0, 0, pdf.w, 9, { fill: WOLF });
    put(text('SYM Wolf 125 (SB125Ni), 2012', W, { size: 10.5, color: SOFT, after: 2 })); put(head(mod.title, 28)); y += 2;
    if (studio && three) {
      const first = prep.fasteners.find((f) => !f.hidden) ?? prep.fasteners[0], v = (first && three.lib.placeOf(first.key, mod.id)?.view) ?? plan[0]!.scene.views[0]![1];
      const shot = await shoot({ base: {}, acts: [], tools: [], tags: [], glows: [], flows: [], views: [[0, { t: [0, 0.55, 0], az: v.az, el: Math.max(6, Math.min(24, v.el)), d: 3.35 }]], dur: 1 }, new Map(), { t: 0.5, tags: [], tools: [], moves: [] }, prep.fasteners.flatMap((f) => f.nodes)); tick('Motocykl');
      const w = 250, pic = picture(shot, w, prep.fasteners.length ? { caption: ['Na żółto: śruby, które będziesz odkręcać.'] } : {}), side = group([text(mod.intro, W - w - 18), ...(mod.shop && mod.level !== 4 ? [text(mod.shop, W - w - 18)] : []), ...(mod.basis ? [text(`Podstawa: ${mod.basis}.`, W - w - 18, { size: 9, color: SOFT })] : [])]);
      pic.draw(page, L, y); side.draw(page, L + w + 18, y); y += Math.max(pic.h, side.h) + 12;
    } else { put(text(mod.intro)); if (mod.shop && mod.level !== 4) put(text(mod.shop)); if (mod.basis) put(text(`Podstawa: ${mod.basis}.`, W, { size: 9, color: SOFT })); put(note('To urządzenie nie pokazuje grafiki 3D, dlatego instrukcja powstała bez obrazków.', 'warn', W)); }
    if (mod.shop && mod.level === 4) put(note(mod.shop, 'stop', W));
    for (const r of notice.reasons) put(note(r, notice.level === 'block' ? 'stop' : 'warn', W));
    section('Kroki', 40, false);
    const toc = { page, y }, rowsPer = Math.ceil(mod.steps.length / 2), tocRows = mod.steps.map((s) => pdf.wrap(s.title, 'text', 9.5, colW - 42)), colH = (from: number, to: number) => tocRows.slice(from, to).reduce((h, r) => h + r.length * 12 + 2.5, 0);
    y += Math.max(colH(0, rowsPer), colH(rowsPer, tocRows.length)) + 4;
    if (three) put(text('Niebieska strzałka pokazuje ruch części albo klucza. „W lewo” i „w prawo” liczy się zawsze, patrząc prosto na łeb śruby.', W, { size: 9, color: SOFT }));

    /* ---------- co przygotować ---------- */
    section('Przygotuj, zanim zaczniesz', 120);
    const ofTool = (t: ToolItem): { t: string; c?: Rgb }[] => {
      const bag = [...prep.need.tools, ...prep.easier].map((x) => x.id), mine = prep.fasteners.filter((f) => toolFor(f, bag) === t.id), sizes = [...new Set(mine.filter((f) => state.toolSizes[f.key]).map((f) => sizeText(f, state.toolSizes[f.key]!)))].sort((a, b) => a.localeCompare(b, 'pl', { numeric: true })), left = mine.filter((f) => !state.toolSizes[f.key]).length;
      return [...(t.note ? [{ t: t.note }] : []), ...(sizes.length ? [{ t: `Rozmiary: ${sizes.join(', ')}`, c: OK }] : []), ...(left ? [{ t: `Rozmiary do zmierzenia: ${left}`, c: WARN }] : []), ...(t.specs ?? []).map((id) => { const r = resolveSpec(id, state.specOverrides, state.profile.origin); return { t: `${r.spec.label.replace(/ \([^()]*\)$/, '')}: ${r.warning ? 'do zweryfikowania' : r.text}`, c: r.warning ? WARN : OK }; })];
    };
    for (const [title, items] of [['Niezbędne narzędzia', prep.need.tools], ['Chemia i płyny', prep.need.chem], ['Miejsce i ochrona', prep.need.safety], ['Części do kupienia', prep.need.parts], ['Ułatwi pracę, ale nie jest konieczne', prep.easier]] as const) {
      if (!items.length) continue; section(title, 40, false); columns(items.map((t) => box(t.label, colW, ofTool(t))));
    }

    /* ---------- klucze ---------- */
    if (known.length) { section('Klucze, które masz już dobrane', 30, false); columns(known.map((f) => blank(shortName(f), '', colW, sizeText(f, state.toolSizes[f.key]!)))); }
    if (unknown.length) {
      section('Zmierz i dobierz klucze', 120);
      const kinds = [...new Set(unknown.map((f) => f.drive))] as Drive[];
      const kw = kinds.length > 1 ? colW : W;
      columns(kinds.map((d) => group([text(DRIVES[d].label, kw, { font: 'bold', size: 11, after: 2 }), text(`Czym: ${low(HOW[d].tool)}.`, kw, { size: 9, color: SOFT }), ...HOW[d].steps.map((s, i) => numbered(i + 1, s, kw)), ...(HOW[d].without ? [text(HOW[d].without!, kw, { size: 9.5, color: SOFT })] : [])])), kinds.length > 1 ? 2 : 1);
      y += 4; const cw = (W - 2 * GAP) / 3, cards: Block[] = [];
      for (const f of unknown) cards.push(await card(f, cw));
      for (let i = 0; i < cards.length; i += 3) { const row = cards.slice(i, i + 3), h = Math.max(...row.map((b) => b.h)); need(h); row.forEach((b, k) => b.draw(page, L + k * (cw + GAP), y)); y += h + 12; }
    }
    if (prep.measures.length) {
      section('Zmierz w trakcie pracy', 40, false);
      for (const m of prep.measures) { const s = stepOfMeasure(mod, m.id), n = s ? mod.steps.indexOf(s) + 1 : 0; put(blank(`${m.label}${n ? ` (krok ${n})` : ''}`, m.unit, W, state.measurements[m.id]?.value ?? null)); }
    }

    /* ---------- kroki ---------- */
    const starts: number[] = [];
    for (const [i, s] of mod.steps.entries()) await step(s, i, starts);

    /* ---------- wartości ---------- */
    if (prep.specs.length) {
      section('Momenty, płyny i wymiary', 60); put(text('Wartość „do zweryfikowania” to trop z instrukcji innej wersji. Sprawdź ją, zanim jej użyjesz, i wpisz pewną obok.', W, { size: 9.5, color: SOFT }));
      for (const x of prep.specs) {
        const r = resolveSpec(x.id, state.specOverrides, state.profile.origin), lead = r.warning && x.best ? `Trop: ${x.best.text} (${x.best.from})` : r.warning ? `Do zweryfikowania. ${x.howToConfirm}` : r.source ? `Źródło: ${r.source}` : '';
        put(group([blank(x.label, x.unit.startsWith('nr') ? '' : x.unit, W, r.warning ? null : r.value), ...(lead ? [text(lead, W - 128, { size: 9, color: r.warning ? WARN : SOFT })] : [])], 9));
      }
    }

    /* ---------- spis kroków i stopki ---------- */
    let ty = toc.y; tocRows.forEach((rows, i) => {
      if (i === rowsPer) ty = toc.y; const x = L + (i >= rowsPer ? colW + 18 : 0), n = String(starts[i]);
      toc.page.text(x, ty + 9, String(i + 1), 'bold', 9.5, WARN); rows.forEach((r, k) => toc.page.text(x + 18, ty + 9 + k * 12, r, 'text', 9.5)); toc.page.text(x + colW - pdf.width(n, 'text', 9.5), ty + 9, n, 'text', 9.5, SOFT); ty += rows.length * 12 + 2.5;
    });
    pdf.pages.forEach((p, i) => { const t = `${i + 1} z ${pdf.pages.length}`; p.text(L, pdf.h - 26, mod.title, 'text', 8.5, SOFT); p.text(R - pdf.width(t, 'text', 8.5), pdf.h - 26, t, 'text', 8.5, SOFT); });
    return { bytes: await pdf.finish(), pages: pdf.pages.length, pictures };
  } finally { if (studio) { signal?.removeEventListener('abort', studio.close); studio.close(); } }

  async function card(f: Fastener, w: number): Promise<Block> {
    const parts: Block[] = [], m = three?.lib.measureScene(f.key, f.jobs.includes(mod.id) ? mod.id : f.jobs[0]!);
    if (m && studio) {
      const a = f.drive === 'hex' || f.drive === 'hook' ? m.scene.tools[0]! : m.scene.tools.at(-1)!, t = a.a + (a.b - a.a) * 0.75;
      const shot = await shoot(m.scene, m.before, { t, tags: m.scene.tags.filter((x) => t >= x.a && t < x.b), tools: [], moves: [] }); tick('Dobór kluczy'); parts.push({ ...picture(shot, w, { size: 7.4 }), after: 5 });
    }
    const word = DRIVES[f.drive].word, unit = f.drive === 'cross' || f.drive === 'torx' ? '' : 'mm';
    parts.push(text(shortName(f), w, { font: 'bold', size: 9.6, after: 5 }), { h: 14, after: 3, draw: (p, x, yy) => { p.text(x, yy + 9, `${word.charAt(0).toUpperCase()}${word.slice(1)}`, 'text', 9, SOFT); const a = x + pdf.width(word, 'text', 9) + 9, b = x + w - (unit ? 19 : 0); p.path([[a, yy + 10.5], [b, yy + 10.5]], { stroke: SOFT, w: 0.7 }); if (unit) p.text(x + w - 15, yy + 9, unit, 'text', 9, SOFT); } });
    if (f.hidden) parts.push(text(f.hidden, w, { size: 8.4, color: SOFT, after: 2 })); if (f.note) parts.push(text(f.note, w, { size: 8.4, color: SOFT, after: 2 }));
    for (const l of sizeLeads(f).slice(0, 1)) parts.push(text(`Trop: ${l}`, w, { size: 8, color: WARN, after: 2 }));
    return group(parts);
  }

  async function step(s: Step, i: number, starts: number[]) {
    const at = plan[i], shots: { shot: Shot; caption: string[] }[] = [], w = (W - GAP) / 2;
    if (at) for (const f of at.frames) { const shot = await shoot(at.scene, at.before, f); if (!f.weak || at.frames.length === 1 || shot.moves.some((m) => span(m) > 0.055 && [m.from, m.to].some((q) => Math.min(...q) > 0.03 && Math.max(...q) < 0.97))) shots.push({ shot, caption: turnText(f, shot) }); tick(`Krok ${i + 1}: ${s.title}`); }
    const stageName = s.stage && s.stage !== mod.steps[i - 1]?.stage ? STAGE_LABEL[s.stage] : null, title = head(s.title, 18, W - 34), warns = (s.warn ?? []).map((x) => note(x.text, x.level === 'stop' ? 'stop' : 'warn', W));
    const top = title.h + 10 + warns.reduce((h, b) => h + b.h + 8, 0) + (stageName ? 18 : 0) + (shots.length ? (w * PHOTO.h) / PHOTO.w + 30 : 40);
    if (y > TOP + 1) y += 12; need(top); if (y > TOP + 1) { page.path([[L, y], [R, y]], { stroke: LINE, w: 0.8 }); y += 14; }
    if (stageName) put(text(stageName, W, { font: 'bold', size: 10.5, color: WARN, after: 6 }));
    starts[i] = pdf.pages.length; pdf.mark(`${i + 1}. ${s.title}`, y);
    const n = String(i + 1); page.circle(L + 11, y + 11, 11.5, { fill: WOLF }); page.text(L + 11 - pdf.width(n, 'head', 14) / 2, y + 16, n, 'head', 14); title.draw(page, L + 32, y + 1); y += Math.max(title.h, 23) + 8;
    warns.forEach(put);
    const body = (bw: number): Block[] => [
      ...(s.widget === 'bleedMethod' ? BLEED_METHODS[state.bleedMethod].steps.map((b, k) => numbered(k + 1, b, bw)) : []), ...s.body.map((b, k) => numbered(k + 1, b, bw)),
      ...(s.why ? [text(s.why, bw, { size: 9.5, color: SOFT, after: 7 })] : []),
      ...(s.confirm?.length ? titled(text('Po czym poznasz, że jest dobrze', bw, { font: 'bold', after: 4 }), s.confirm.map((c) => box(c, bw))) : []),
      ...(s.measure ?? []).map((id) => { const m = MEASUREMENT_BY_ID[id]!; return blank(m.label, m.unit, bw, state.measurements[id]?.value ?? null); }),
      ...(s.specs ?? []).map((id) => { const r = resolveSpec(id, state.specOverrides, state.profile.origin); return text(`${r.spec.label}: ${r.warning ? `do zweryfikowania${r.spec.best ? `, trop ${r.spec.best.text}` : ''}` : r.text}`, bw, { font: 'bold', size: 9.5, color: r.warning ? WARN : OK }); }),
      ...(s.redFlags?.length ? titled(text('Przerwij, gdy', bw, { font: 'bold', color: STOP, after: 3 }), s.redFlags.map((f) => text(`${f.label}. ${f.action}`, bw, { size: 9.5 }))) : []),
    ];
    let rest: Block[] | null = null;
    for (let k = 0; k < shots.length; k += 2) {
      const row = shots.slice(k, k + 2).map((x, j) => picture(x.shot, w, { ...(shots.length > 1 ? { n: k + j + 1 } : {}), caption: x.caption })), h = Math.max(...row.map((b) => b.h)); need(h);
      row.forEach((b, j) => b.draw(page, L + j * (w + GAP), y));
      if (row.length === 1) { // obok ostatniego obrazka jest miejsce na tekst
        const all = body(w - 6); let yy = y, m = 0; while (m < all.length && yy + all[m]!.h <= y + h) { all[m]!.draw(page, L + w + GAP + 6, yy); yy += all[m]!.h + (all[m]!.after ?? 5); m++; }
        const wide = body(W); if (m === all.length) rest = []; else rest = wide.slice(m);
      }
      y += h + 10;
    }
    for (const b of rest ?? body(W)) put(b);
  }
}
