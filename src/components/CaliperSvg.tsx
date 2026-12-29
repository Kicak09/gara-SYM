import type { CaliperZone } from '../types';

export const ZONE_LABELS: Record<CaliperZone, { pl: string; en: string }> = {
  slidePins: { pl: 'Prowadnice', en: 'slide pins' }, padBack: { pl: 'Tył płytki klocka', en: 'backing plate' }, padFriction: { pl: 'Okładzina', en: 'friction material' },
  disc: { pl: 'Tarcza', en: 'brake disc' }, pistons: { pl: 'Tłoczki', en: 'pistons' }, bleeder: { pl: 'Odpowietrznik', en: 'bleeder valve' },
  padPin: { pl: 'Pin klocków', en: 'pad pin' }, padSpring: { pl: 'Sprężyna klocków', en: 'pad spring' },
};
const LABEL_POS: Record<CaliperZone, { x: number; y: number; to: string; anchor?: 'end' }> = {
  slidePins: { x: 268, y: 22, to: 'M264 18 L196 34' }, disc: { x: 268, y: 300, to: 'M264 295 L216 280' },
  padPin: { x: 326, y: 76, to: 'M322 72 L296 82' }, padBack: { x: 326, y: 128, to: 'M322 124 L250 130' }, padFriction: { x: 326, y: 180, to: 'M322 176 L230 172' },
  padSpring: { x: 326, y: 236, to: 'M322 230 L252 222' }, pistons: { x: 8, y: 300, to: 'M52 286 L140 184' }, bleeder: { x: 8, y: 20, to: 'M46 27 L52 84' },
};

/** Widok z góry w przekroju. Układ typowy, nie rysunek Twojego zacisku. */
export function CaliperSvg({ focus = [], onZone, marks = {} }: { focus?: CaliperZone[]; onZone?: (z: CaliperZone) => void; marks?: Partial<Record<CaliperZone, 'ok' | 'bad' | 'info'>> }) {
  const markColor = { ok: '#63d489', bad: '#ff6257', info: '#ff9b42' } as const;
  const paint = (z: CaliperZone, base: string) => (marks[z] ? markColor[marks[z]!] : base);
  const dim = (z: CaliperZone) => (focus.length && !focus.includes(z) ? 0.35 : 1);
  const hit = (z: CaliperZone) => (onZone ? {
    onClick: () => onZone(z), role: 'button', tabIndex: 0, 'aria-label': ZONE_LABELS[z].pl, style: { cursor: 'pointer' },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onZone(z); } },
  } : {});
  const shown = (Object.keys(LABEL_POS) as CaliperZone[]).filter((z) => onZone || !focus.length || focus.includes(z));
  return (
    <svg viewBox="0 0 460 320" className="mx-auto block w-full max-w-lg" role={onZone ? 'group' : 'img'} aria-label="Przekrój zacisku hamulcowego">
      <rect x={66} y={56} width={240} height={200} rx={16} fill="#2c3034" stroke="#6a7178" strokeWidth={2} />
      <rect x={176} y={70} width={74} height={172} fill="#17191b" />
      <g opacity={dim('slidePins')} {...hit('slidePins')}>{[36, 264].map((y) => <g key={y}><rect x={60} y={y - 14} width={150} height={28} fill="transparent" /><rect x={66} y={y - 6} width={140} height={12} rx={6} fill={paint('slidePins', '#d6dadd')} /></g>)}</g>
      <g opacity={dim('disc')} {...hit('disc')}><rect x={196} y={14} width={34} height={56} fill="transparent" /><rect x={207} y={16} width={12} height={284} fill={paint('disc', '#aab0b6')} /><rect x={196} y={242} width={34} height={60} fill="transparent" /></g>
      <g opacity={dim('pistons')} {...hit('pistons')}>{[98, 166].map((y) => <rect key={y} x={116} y={y} width={58} height={48} rx={5} fill={paint('pistons', '#8d949b')} stroke="#17191b" strokeWidth={2} />)}</g>
      <g opacity={dim('padBack')} {...hit('padBack')}><rect x={174} y={90} width={12} height={134} fill={paint('padBack', '#6a7178')} /><rect x={240} y={90} width={12} height={134} fill={paint('padBack', '#6a7178')} /></g>
      <g opacity={dim('padFriction')} {...hit('padFriction')}><rect x={186} y={96} width={19} height={122} fill={paint('padFriction', '#7a5230')} /><rect x={221} y={96} width={19} height={122} fill={paint('padFriction', '#7a5230')} /></g>
      <g opacity={dim('padPin')} {...hit('padPin')}><rect x={96} y={70} width={206} height={24} fill="transparent" /><rect x={100} y={79} width={198} height={7} rx={3.5} fill={paint('padPin', '#d6dadd')} /></g>
      <g opacity={dim('padSpring')} {...hit('padSpring')}><rect x={170} y={220} width={86} height={20} fill="transparent" /><path d="M172 234 Q192 218 212 230 Q232 218 254 234" fill="none" stroke={paint('padSpring', '#d6dadd')} strokeWidth={4} /></g>
      <g opacity={dim('bleeder')} {...hit('bleeder')}><rect x={30} y={76} width={44} height={36} fill="transparent" /><rect x={50} y={86} width={18} height={16} fill={paint('bleeder', '#ffc21f')} /><rect x={36} y={90} width={16} height={8} rx={3} fill={paint('bleeder', '#ffc21f')} /></g>
      {shown.map((z) => <g key={z} pointerEvents="none"><path d={LABEL_POS[z].to} stroke="#8d949b" strokeWidth={1.5} /><text x={LABEL_POS[z].x} y={LABEL_POS[z].y} fontSize={16} fontWeight={600} fill="#f4f2ec">{ZONE_LABELS[z].pl}</text></g>)}
    </svg>
  );
}
