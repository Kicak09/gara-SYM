import { MY_LOOK, type BikeLook } from '../data/variants';

/** Położenie punktów na schemacie własnego egzemplarza, w procentach. */
export const SCHEMATIC_POINTS: Record<string, { x: number; y: number }> = {
  topClamp: { x: 71.5, y: 24 }, lowerClamp: { x: 73.5, y: 36 }, forkTube: { x: 75.6, y: 46 }, fender: { x: 84.5, y: 51.5 },
  frontAxle: { x: 81.5, y: 74 }, frontCaliper: { x: 74.5, y: 66 }, frontMaster: { x: 65, y: 14 }, exhaust: { x: 30, y: 78 },
  lowPipe: { x: 61, y: 86 }, rearDisc: { x: 21.5, y: 65 }, rearMaster: { x: 38, y: 63 }, sideStand: { x: 44, y: 92 },
  rearWheel: { x: 9, y: 74 }, tank: { x: 55, y: 29 }, tail: { x: 24, y: 34 },
};

const wave = (cx: number, cy: number, r: number) => {
  const pts = Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * Math.PI * 2; const q = r + 3.2 * Math.cos(a * 12); return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; });
  return `M${pts.join('L')}Z`;
};

function Wheel({ cx, spokes, brake }: { cx: number; spokes: BikeLook['frontSpokes']; brake: 'disc' | 'wave' | 'drum' | 'front' }) {
  const cy = 296, five = [0, 72, 144, 216, 288];
  const r = brake === 'front' ? 34 : 28;
  return (
    <g>
      <circle cx={cx} cy={cy} r={82} fill="#0f1112" stroke="#4a5056" strokeWidth={3} />
      <circle cx={cx} cy={cy} r={60} fill="#212427" stroke="#6a7178" strokeWidth={3} />
      {spokes === 'curved' && five.map((a) => <path key={a} d={`M${cx} ${cy} C${cx + 26} ${cy - 14} ${cx + 26} ${cy - 38} ${cx - 2} ${cy - 58}`} transform={`rotate(${a} ${cx} ${cy})`} stroke="#5b6269" strokeWidth={11} strokeLinecap="round" fill="none" />)}
      {spokes === 'straight' && five.map((a) => <path key={a} d={`M${cx - 5} ${cy} L${cx - 9} ${cy - 58} M${cx + 5} ${cy} L${cx + 9} ${cy - 58}`} transform={`rotate(${a} ${cx} ${cy})`} stroke="#5b6269" strokeWidth={7} fill="none" />)}
      {spokes === 'wire' && Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${cx} ${cy - 10} L${cx + (i % 2 ? 9 : -9)} ${cy - 59}`} transform={`rotate(${i * 15} ${cx} ${cy})`} stroke="#aab0b6" strokeWidth={1.4} />)}
      {brake === 'drum' ? (
        <><circle cx={cx} cy={cy} r={25} fill="#6a7178" stroke="#aab0b6" strokeWidth={3} /><path d={`M${cx + 8} ${cy + 8} L${cx + 30} ${cy + 32}`} stroke="#aab0b6" strokeWidth={6} strokeLinecap="round" /></>
      ) : (
        <>
          {brake === 'wave' ? <path d={wave(cx, cy, r + 3)} fill="none" stroke="#c4c9cd" strokeWidth={8} /> : <circle cx={cx} cy={cy} r={r} fill="none" stroke={brake === 'disc' ? '#c9a24a' : '#c4c9cd'} strokeWidth={9} />}
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#212427" strokeWidth={3} strokeDasharray="3 8" />
        </>
      )}
      <circle cx={cx} cy={cy} r={8} fill="#aab0b6" />
    </g>
  );
}

/** Prawy bok, przód po prawej. Uproszczony rysunek, nie w skali: różnice wersji są przerysowane, żeby było je widać. */
export function BikeSvg({ look = MY_LOOK, label = 'Uproszczony schemat Twojego motocykla, prawy bok' }: { look?: BikeLook; label?: string }) {
  const classic = look.body === 'classic';
  const c = look.color;
  return (
    <svg viewBox="0 0 640 400" className="block w-full" role="img" aria-label={label}>
      <line x1="10" y1="380" x2="630" y2="380" stroke="#43494f" strokeWidth="2" />
      <Wheel cx={138} spokes={look.rearSpokes} brake={look.rear} /><Wheel cx={522} spokes={look.frontSpokes} brake="front" />
      <path d="M138 296 L290 262" stroke="#4a5056" strokeWidth="14" strokeLinecap="round" />
      <path d="M285 270 L300 170 L440 130 L432 100" stroke="#33383d" strokeWidth="16" fill="none" strokeLinejoin="round" />
      {look.centerStand && <path d="M304 312 L322 374 M310 374h24" stroke="#8d949b" strokeWidth="6" strokeLinecap="round" />}
      {/* rura wydechu: ostre „V” z przodu albo długi odcinek poziomy */}
      {look.header === 'v'
        ? <path d="M402 214 C440 226 432 268 414 300 L396 342 Q388 354 374 342 L344 322 L236 318" stroke="#ff6257" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M402 214 C440 222 430 290 424 312 Q418 332 396 332 L268 332 L236 318" stroke="#ff6257" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {look.muffler === 'short'
        ? <><path d="M236 318 L150 304" stroke="#0f1112" strokeWidth="40" strokeLinecap="round" /><path d="M236 318 L150 304" stroke="#4a5056" strokeWidth="32" strokeLinecap="round" /><path d="M212 298 L206 332 M168 291 L162 325" stroke="#aab0b6" strokeWidth="4" /></>
        : <><path d={classic ? 'M250 322 L60 306' : 'M240 314 L98 236'} stroke="#0f1112" strokeWidth={classic ? 30 : 40} strokeLinecap="round" /><path d={classic ? 'M250 322 L60 306' : 'M240 314 L98 236'} stroke={classic ? '#c4c9cd' : '#8d949b'} strokeWidth={classic ? 22 : 32} strokeLinecap="round" /></>}
      <path d="M300 230 L322 196 L396 186 L410 226 L396 306 L312 310 Z" fill="#3a4046" stroke="#6a7178" strokeWidth="3" />
      <circle cx="352" cy="270" r="28" fill="#2c3034" stroke="#6a7178" strokeWidth="3" />
      <path d="M330 206h62M328 216h66M326 226h70" stroke="#6a7178" strokeWidth="3" />
      <path d="M250 200 L272 262 M262 262h26" stroke="#aab0b6" strokeWidth="7" strokeLinecap="round" />
      <path d="M296 316 L272 372 M262 374h22" stroke="#aab0b6" strokeWidth="6" strokeLinecap="round" />
      {classic ? (
        <>
          <path d="M96 150 C130 128 200 126 300 136 L306 156 L120 164 Z" fill="#0f1112" />
          <path d="M206 168 L296 164 L282 214 L226 206 Z" fill={c} />
          <path d="M296 150 C304 108 360 98 428 116 C444 122 444 146 424 152 L316 160 Z" fill={c} />
          <path d="M160 170 L146 284" stroke="#c4c9cd" strokeWidth="11" strokeDasharray="6 4" />
          <path d="M60 236 C74 206 118 196 160 208" stroke={c} strokeWidth="10" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M96 120 L190 112 L250 140 L300 148 L292 172 L200 172 L104 138 Z" fill={c} />
          <path d="M118 112 L196 98 L262 128 L322 136 L300 152 L246 146 L186 118 Z" fill="#0f1112" />
          <path d="M200 172 L292 172 L286 200 L238 196 Z" fill="#24282b" />
          <path d="M300 148 C300 104 352 82 412 92 L438 116 L420 150 L340 166 Z" fill={c} />
          <path d="M420 146 L444 130 L434 190 L410 226 L396 186 Z" fill={c} />
          <text x="342" y="136" fontFamily="Barlow Condensed" fontWeight="600" fontSize="30" fill="#17191b">SYM</text>
          <text x="210" y="190" fontFamily="Barlow Condensed" fontWeight="600" fontSize="17" fill="#f4f2ec">Wolf</text>
        </>
      )}
      <path d="M452 84 L490 196" stroke="#d6dadd" strokeWidth="13" />
      <path d="M488 190 L522 296" stroke="#0f1112" strokeWidth="21" strokeLinecap="round" /><path d="M488 190 L522 296" stroke="#4a5056" strokeWidth="2" />
      <path d="M446 98 L472 90 M458 138 L486 128" stroke="#6a7178" strokeWidth="12" strokeLinecap="round" />
      {classic
        ? <path d="M446 250 C462 206 540 192 590 238" stroke={c} strokeWidth="11" fill="none" strokeLinecap="round" />
        : <path d="M452 214 C470 190 520 186 582 222 C560 208 530 212 516 226 L522 268 L506 262 L494 214 C480 212 462 226 446 250 Z" fill={c} />}
      {classic
        ? <><circle cx="494" cy="126" r="25" fill="#f4f2ec" stroke="#c4c9cd" strokeWidth="6" /><circle cx="462" cy="78" r="11" fill="#0f1112" stroke="#aab0b6" strokeWidth="3" /><circle cx="486" cy="84" r="11" fill="#0f1112" stroke="#aab0b6" strokeWidth="3" /></>
        : <><path d="M474 96 L506 116 L500 152 L470 146 Z" fill="#f4f2ec" stroke="#6a7178" strokeWidth="3" /><circle cx="470" cy="70" r="14" fill="#0f1112" stroke="#aab0b6" strokeWidth="3" /></>}
      <path d="M452 82 L444 62 L396 60" stroke="#6a7178" strokeWidth="9" fill="none" strokeLinecap="round" />
      <rect x="404" y="44" width="28" height="15" rx="3" fill="#0f1112" stroke="#aab0b6" strokeWidth="2" />
      <path d="M430 58 C462 110 446 200 474 250" stroke="#0f1112" strokeWidth="4" fill="none" />
      <rect x="462" y="246" width="28" height="42" rx="5" fill="#c9a24a" stroke="#17191b" strokeWidth="2" transform="rotate(-14 476 267)" />
      <circle cx="522" cy="296" r="7" fill="#f4f2ec" />
    </svg>
  );
}
