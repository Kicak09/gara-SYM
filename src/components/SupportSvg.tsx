import type { SupportPoint } from '../engine/simulatorReducer';

/** Przód od lewej, jak na zdjęciu 03c: rura wychodzi z przodu silnika i schodzi niżej niż jego dno. */
export function SupportSvg({ point = 'none', lifted = false }: { point?: SupportPoint; lifted?: boolean }) {
  const bad = point === 'exhaust' || point === 'wide_board';
  return (
    <svg viewBox="0 0 460 300" className="mx-auto block w-full max-w-lg" role="img" aria-label="Rura wydechu biegnie niżej niż dno silnika">
      <line x1={8} y1={282} x2={452} y2={282} stroke="#6a7178" strokeWidth={3} />
      <g className="part" style={{ transform: `translateY(${lifted ? -12 : 0}px)` }}>
        <circle cx={78} cy={214} r={66} fill="#0f1112" stroke="#6a7178" strokeWidth={3} /><circle cx={78} cy={214} r={44} fill="#212427" stroke="#6a7178" strokeWidth={2} />
        <path d="M150 20 L112 122" stroke="#d6dadd" strokeWidth={13} /><path d="M114 116 L78 214" stroke="#0f1112" strokeWidth={22} strokeLinecap="round" /><path d="M114 116 L78 214" stroke="#6a7178" strokeWidth={2} />
        <path d="M150 20 L186 40 L300 58" stroke="#4a5056" strokeWidth={16} fill="none" strokeLinecap="round" />
        <circle cx={158} cy={28} r={14} fill={point === 'headstock' ? '#63d489' : '#4a5056'} stroke="#17191b" strokeWidth={2} />
        <path d="M226 84 L318 72 L340 110 L396 116 L396 200 L236 214 L212 150 Z" fill="#3a4046" stroke="#8d949b" strokeWidth={3} />
        <circle cx={306} cy={162} r={30} fill="#2c3034" stroke="#8d949b" strokeWidth={3} />
        <path d="M228 96 C190 92 190 140 204 186 Q214 230 240 236 L408 236" stroke={point === 'exhaust' || point === 'wide_board' ? '#ff6257' : '#d0524a'} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d="M252 210 L384 199" stroke="#63d489" strokeWidth={5} strokeDasharray="9 6" />
      </g>
      {point === 'wide_board' && <><rect x={216} y={247} width={190} height={12} fill="#b98a4e" /><path d="M282 259h58v23h-58z" fill="#8d949b" /></>}
      {point === 'exhaust' && <path d="M286 247h52v35h-52z" fill="#8d949b" />}
      {/* Kloc jest obok rury (bliżej patrzącego), więc rysujemy go przed nią. */}
      {point === 'engine_block' && <><rect x={292} y={lifted ? 194 : 206} width={42} height={44} fill="#b98a4e" stroke="#17191b" strokeWidth={2} /><path d={`M298 ${lifted ? 238 : 250}h30V282h-30z`} fill="#8d949b" stroke="#17191b" strokeWidth={2} /></>}
      {point === 'headstock' && <path d="M158 44 V282 M126 282 H190" stroke="#63d489" strokeWidth={9} strokeLinecap="round" />}
      {bad && <g><circle cx={312} cy={236} r={19} fill="none" stroke="#ff6257" strokeWidth={5} /><path d="M299 249 L325 223" stroke="#ff6257" strokeWidth={5} /></g>}
      <text x={404} y={262} textAnchor="end" fontSize={16} fontWeight={600} fill="#ff6257">{bad || point === 'none' ? '' : 'rura: zakaz'}</text>
      {point === 'none' && <text x={250} y={266} fontSize={16} fontWeight={600} fill="#ff6257">rura: zakaz podpierania</text>}
      <text x={402} y={186} fontSize={16} fontWeight={600} fill="#63d489">dno</text><text x={402} y={204} fontSize={16} fontWeight={600} fill="#63d489">silnika</text>
      <text x={178} y={26} fontSize={16} fontWeight={600} fill="#63d489">główka ramy</text>
    </svg>
  );
}
