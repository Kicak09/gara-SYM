import type { ForkPart } from '../types';

export const FORK_LABELS: Record<ForkPart, { pl: string; en: string }> = {
  cap: { pl: 'Korek', en: 'fork cap' }, spacer: { pl: 'Tuleja', en: 'spacer' }, spring: { pl: 'Sprężyna', en: 'spring' }, damper: { pl: 'Tłumik', en: 'damper rod' },
  innerTube: { pl: 'Rura nośna', en: 'inner tube' }, dustSeal: { pl: 'Pierścień przeciwpyłowy', en: 'dust seal' }, clip: { pl: 'Zabezpieczenie', en: 'retaining clip' },
  oilSeal: { pl: 'Uszczelniacz', en: 'oil seal' }, washer: { pl: 'Podkładka', en: 'washer' }, bushing: { pl: 'Tuleja ślizgowa', en: 'bushing' },
  lowerLeg: { pl: 'Goleń', en: 'lower leg' }, bottomBolt: { pl: 'Dolna śruba', en: 'socket bolt' },
};

/** [x, y] środka górnej krawędzi części: złożona i rozstrzelona; h = wysokość rysunku. */
const POS: Record<ForkPart, { a: [number, number]; e: [number, number]; h: number }> = {
  lowerLeg: { a: [210, 170], e: [262, 420], h: 190 },
  damper: { a: [210, 238], e: [62, 268], h: 110 },
  spring: { a: [210, 92], e: [62, 138], h: 100 },
  spacer: { a: [210, 50], e: [62, 74], h: 40 },
  innerTube: { a: [210, 40], e: [262, 16], h: 210 },
  bushing: { a: [210, 217], e: [262, 382], h: 16 },
  washer: { a: [210, 209], e: [262, 354], h: 5 },
  oilSeal: { a: [210, 188], e: [262, 316], h: 18 },
  clip: { a: [210, 181], e: [262, 288], h: 5 },
  dustSeal: { a: [210, 163], e: [262, 248], h: 14 },
  bottomBolt: { a: [210, 352], e: [262, 628], h: 30 },
  cap: { a: [210, 22], e: [62, 24], h: 24 },
};
const ORDER = Object.keys(POS) as ForkPart[];
const ring = (h: number, fill: string) => <><rect x={-31} y={0} width={62} height={h} fill={fill} opacity={0.35} /><rect x={-31} y={0} width={10} height={h} rx={1.5} fill={fill} /><rect x={21} y={0} width={10} height={h} rx={1.5} fill={fill} /></>;

export function ForkSvg({ exploded = false, focus = [], oil = 0, bubbles = 0, sealFlipped = false, film = false, sealCut = false, showGap = false, labels = true }: {
  exploded?: boolean; focus?: ForkPart[]; oil?: number; bubbles?: number; sealFlipped?: boolean; film?: boolean; sealCut?: boolean; showGap?: boolean; labels?: boolean;
}) {
  const H = exploded ? 680 : 400;
  const oilTop = 340 - Math.min(oil, 120) * 1.9;
  const hot = (p: ForkPart) => focus.length === 0 || focus.includes(p);
  const shape: Record<ForkPart, React.ReactNode> = {
    lowerLeg: <><path d="M-34 0 H-22 V168 H22 V0 H34 V190 H-34 Z" fill="#0f1112" stroke="#6a7178" strokeWidth={2} /><rect x={-22} y={0} width={44} height={168} fill="#6a7178" opacity={0.12} /></>,
    damper: <><rect x={-6} y={0} width={12} height={100} fill="#8d949b" /><rect x={-13} y={0} width={26} height={10} fill="#aab0b6" /><rect x={-10} y={98} width={20} height={12} fill="#aab0b6" /></>,
    spring: <path d={Array.from({ length: 10 }, (_, i) => `M-12 ${i * 10 + 2} L12 ${i * 10 + 9}`).join(' ')} stroke="#d6dadd" strokeWidth={4} strokeLinecap="round" />,
    spacer: <rect x={-10} y={0} width={20} height={40} fill="#4a5056" stroke="#8d949b" strokeWidth={2} />,
    innerTube: <><rect x={-20} y={0} width={40} height={210} fill="#d6dadd" opacity={0.12} /><rect x={-20} y={0} width={5} height={210} fill="#e6e9eb" /><rect x={15} y={0} width={5} height={210} fill="#e6e9eb" />{film && <path d="M-23 -4 H23 V26 H-23 Z" fill="#7cc7ff" opacity={0.45} stroke="#7cc7ff" />}</>,
    bushing: ring(16, '#c9a24a'), washer: ring(5, '#aab0b6'),
    oilSeal: <>{ring(18, sealCut ? '#ff6257' : '#63d489')}{[-26, 26].map((x) => <circle key={x} cx={x} cy={sealFlipped ? 4 : 14} r={2.6} fill="#17191b" />)}</>,
    clip: ring(5, '#f4f2ec'), dustSeal: ring(14, '#8d949b'),
    bottomBolt: <><rect x={-5} y={-14} width={10} height={22} fill="#aab0b6" /><rect x={-11} y={8} width={22} height={5} fill="#c9a24a" /><rect x={-10} y={13} width={20} height={17} rx={2} fill="#d6dadd" /></>,
    cap: <><rect x={-13} y={12} width={26} height={12} fill="#8d949b" /><rect x={-22} y={0} width={44} height={14} rx={3} fill="#ffc21f" /></>,
  };
  const labelled = labels ? ORDER.filter((p) => (exploded ? true : focus.includes(p))) : [];
  // Złożona laga ma części blisko siebie, więc podpisy rozsuwamy w pionie.
  let lastY = -99;
  const labelY = new Map<ForkPart, number>();
  [...labelled].sort((a, b) => POS[a].a[1] - POS[b].a[1]).forEach((p) => {
    const mid = (exploded ? POS[p].e[1] : POS[p].a[1]) + (p === 'innerTube' && !exploded ? 60 : p === 'lowerLeg' && !exploded ? 130 : POS[p].h / 2);
    const y = exploded ? mid : Math.max(mid, lastY + 36);
    labelY.set(p, y); lastY = y;
  });

  return (
    <svg viewBox={`0 0 420 ${H}`} className="mx-auto block w-full max-w-md" role="img" aria-label={exploded ? 'Laga rozłożona na części' : 'Przekrój złożonej lagi'}>
      {ORDER.map((p) => {
        const [x, y] = exploded ? POS[p].e : POS[p].a;
        return <g key={p} className="part" style={{ transform: `translate(${x}px, ${y}px)`, opacity: hot(p) ? 1 : 0.3 }}>{shape[p]}</g>;
      })}
      {!exploded && oil > 0 && (
        <g>
          <rect x={195} y={oilTop} width={30} height={Math.max(0, 338 - oilTop)} fill="#ffb03a" opacity={0.45} />
          {Array.from({ length: Math.ceil(bubbles / 14) }, (_, i) => <circle key={i} className="bubble" cx={199 + ((i * 7) % 22)} cy={oilTop + 14 + i * 20} r={2.5 + (i % 2)} fill="#fff" style={{ animationDelay: `${i * 0.2}s` }} />)}
          {showGap && <g stroke="#f4f2ec" strokeWidth={2}><path d={`M120 40 H190 M120 ${oilTop} H190 M132 42 V${oilTop - 2}`} strokeDasharray="4 3" /><text x={122} y={(40 + oilTop) / 2 + 5} textAnchor="end" stroke="none" fill="#f4f2ec" fontSize={15}>poduszka</text></g>}
        </g>
      )}
      {labelled.map((p) => {
        const inner = exploded && POS[p].e[0] === 62;
        const from = (exploded ? POS[p].e[0] : POS[p].a[0]) + (inner ? 24 : 36);
        const x = exploded ? (inner ? 96 : 306) : 268;
        const y = labelY.get(p)!;
        const anchorY = exploded ? y : POS[p].a[1] + (p === 'innerTube' ? 60 : p === 'lowerLeg' ? 130 : POS[p].h / 2);
        const L = FORK_LABELS[p];
        const two = p === 'dustSeal' && exploded;
        return (
          <g key={p} opacity={hot(p) ? 1 : 0.55}>
            <path d={`M${from} ${anchorY} L${x - 4} ${y}`} stroke="#8d949b" strokeWidth={1.5} />
            {two ? <><text x={x} y={y - 6} fontSize={15} fontWeight={600} fill="#f4f2ec">Pierścień</text><text x={x} y={y + 10} fontSize={15} fontWeight={600} fill="#f4f2ec">przeciwpyłowy</text></>
              : <text x={x} y={y + (exploded ? 5 : 1)} fontSize={15} fontWeight={600} fill="#f4f2ec">{!exploded && p === 'dustSeal' ? 'P. przeciwpyłowy' : L.pl}</text>}
            {!exploded && <text x={x} y={y + 16} fontSize={13} fill="#b9bec3">{L.en}</text>}
          </g>
        );
      })}
    </svg>
  );
}
