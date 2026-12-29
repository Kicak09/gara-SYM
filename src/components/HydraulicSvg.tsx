import type { Axis } from '../types';
import { LOW_MARK, type CircuitSim } from '../engine/simulatorReducer';

const mix = (t: number) => {
  const a = [244, 214, 120], b = [92, 52, 20];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(' ')})`;
};

export function HydraulicSvg({ axis, c }: { axis: Axis; c: Pick<CircuitSim, 'reservoir' | 'old' | 'air' | 'bleeder' | 'lever' | 'hose' | 'method'> }) {
  // Świeży płyn wchodzi od zbiorniczka, więc przewód jaśnieje wcześniej niż wężyk.
  const line = mix(Math.max(0, c.old - 20) / 80);
  const end = mix(c.old / 100);
  const resv = mix(c.old > 92 ? 0.7 : 0.05);
  const n = Math.ceil(c.air / 14);
  const level = 58 * (c.reservoir / 100);
  const low = c.reservoir < LOW_MARK;
  const T = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => <text x={x} y={y} fontSize={15} fontWeight={600} fill="#f4f2ec">{children}</text>;
  return (
    <svg viewBox="0 0 460 330" className="mx-auto block w-full max-w-lg" role="img" aria-label={`Układ hamulcowy, ${axis === 'front' ? 'przód' : 'tył'}`}>
      {/* przewód do zacisku */}
      <path d="M150 118 C230 118 120 210 190 236" stroke="#0f1112" strokeWidth={16} fill="none" /><path d="M150 118 C230 118 120 210 190 236" stroke={line} strokeWidth={8} fill="none" />
      {/* zbiorniczek i pompa */}
      <rect x={44} y={22} width={92} height={66} rx={6} fill="#0f1112" stroke="#8d949b" strokeWidth={2} />
      <rect x={48} y={26 + (58 - level)} width={84} height={level} fill={resv} />
      <path d={`M48 ${26 + 58 * (1 - LOW_MARK / 100)} H132`} stroke={low ? '#ff6257' : '#f4f2ec'} strokeWidth={2} strokeDasharray="5 4" />
      <rect x={44} y={100} width={108} height={34} rx={6} fill="#3a4046" stroke="#8d949b" strokeWidth={2} /><rect x={62} y={88} width={12} height={14} fill={resv} />
      <rect x={c.lever === 'pressed' ? 92 : 62} y={106} width={14} height={22} fill="#d6dadd" className="part" />
      {/* klamka albo dźwignia */}
      <g className="part" style={{ transform: `rotate(${c.lever === 'pressed' ? -14 : 8}deg)`, transformOrigin: '46px 128px' }}><path d={axis === 'front' ? 'M46 128 C30 160 28 186 22 214' : 'M46 128 L46 190 L16 206'} stroke="#ffc21f" strokeWidth={11} fill="none" strokeLinecap="round" /></g>
      {/* zacisk */}
      <rect x={176} y={216} width={96} height={76} rx={10} fill="#3a4046" stroke="#8d949b" strokeWidth={2} /><rect x={190} y={232} width={52} height={42} rx={4} fill={line} />
      {/* odpowietrznik */}
      <g><rect x={246} y={198} width={14} height={24} fill={c.bleeder === 'open' ? '#ff9b42' : '#d6dadd'} /><rect x={249} y={184} width={8} height={16} fill={c.bleeder === 'open' ? '#ff9b42' : '#d6dadd'} /></g>
      {/* wężyk i naczynie */}
      {c.hose && <><path d="M253 186 C258 120 408 120 408 256" stroke="#f4f2ec" strokeWidth={12} fill="none" opacity={0.3} /><path d="M253 186 C258 120 408 120 408 256" stroke={end} strokeWidth={7} fill="none" /></>}
      {c.method === 'check_valve' && c.hose && <path d="M323 135 l18 10 l-18 10z" fill="#63d489" stroke="#17191b" />}
      <path d="M370 206 V298 H446 V206" fill="none" stroke="#f4f2ec" strokeWidth={3} /><rect x={372} y={246} width={72} height={51} fill={end} opacity={0.85} />
      {Array.from({ length: n }, (_, i) => {
        const pts: [number, number][] = [[170, 130], [164, 168], [176, 206], [204, 250], [226, 262], [264, 161], [332, 145], [392, 190]];
        const [x, y] = pts[i % pts.length]!;
        return <circle key={i} className="bubble" cx={x} cy={y} r={4 + (i % 2)} fill="#fff" stroke="#17191b" style={{ animationDelay: `${i * 0.25}s` }} />;
      })}
      <T x={146} y={48}>Zbiorniczek</T>{low && <text x={146} y={68} fontSize={15} fontWeight={600} fill="#ff6257">za mało płynu</text>}
      <T x={60} y={238}>{axis === 'front' ? 'Klamka' : 'Dźwignia'}</T><T x={178} y={314}>Zacisk</T>
      <text x={272} y={208} fontSize={15} fontWeight={600} fill={c.bleeder === 'open' ? '#ff9b42' : '#f4f2ec'}>{c.bleeder === 'open' ? 'otwarty' : 'zamknięty'}</text>
      <T x={374} y={318}>{c.method === 'syringe' ? 'Strzykawka' : 'Słoiczek'}</T>
    </svg>
  );
}
