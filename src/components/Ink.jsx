// Éléments graphiques « encre & estampe » en SVG, tous originaux.

export function InkFilter({ id = 'ink', scale = 5, freq = 0.035 }) {
  return (
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

// Tracé en huit stylisé (lemniscate + esses), non officiel.
export function circuitPoints(n = 320) {
  const pts = [];
  const rot = -0.18;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const s = Math.sin(t);
    const c = Math.cos(t);
    const den = 1 + s * s;
    let x = c / den;
    let y = (s * c) / den;
    if (t > 0.35 && t < 1.35) y += Math.sin(((t - 0.35) / 1.0) * Math.PI * 4) * 0.03;
    if (t > 3.6 && t < 4.3) x += Math.sin(((t - 3.6) / 0.7) * Math.PI) * 0.05;
    const X = x * Math.cos(rot) - y * Math.sin(rot);
    const Y = x * Math.sin(rot) + y * Math.cos(rot);
    pts.push([400 + X * 330, 250 + Y * 520]);
  }
  return pts;
}
export const circuitD = (pts = circuitPoints()) =>
  'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');

// Filtres SVG partagés, montés une seule fois.
export function InkDefs() {
  return (
    <svg className="defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <InkFilter id="ink-emaki" scale={4} freq={0.03} />
        <InkFilter id="ink" scale={7} freq={0.04} />
        <InkFilter id="ink-soft" scale={3} freq={0.06} />
      </defs>
    </svg>
  );
}

export function Hanko({ char = '速', size = 'md', className = '' }) {
  return (
    <span className={`hanko hanko--${size} ${className}`} aria-hidden="true">
      {char}
    </span>
  );
}

// Silhouette latérale de monoplace (nez à gauche).
export function CarSil({ x = 0, y = 0, s = 1, fill = '#000', wheel = '#000', accent }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 50 L8 44 L58 40 L92 36 L100 27 L124 26 L132 18 L150 20 L176 30 L192 32 L194 50 Z" fill={fill} />
      <rect x="0" y="49" width="34" height="5" fill={accent || fill} />
      <rect x="178" y="8" width="20" height="6" fill={accent || fill} />
      <rect x="188" y="8" width="5" height="34" fill={fill} />
      <circle cx="40" cy="50" r="12" fill={wheel} />
      <circle cx="160" cy="49" r="14" fill={wheel} />
      <circle cx="112" cy="24" r="6" fill={accent || fill} />
    </g>
  );
}

export function ToriiSil({ x = 0, y = 0, s = 1, fill = '#FF0000', top = '#000' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="22" y="30" width="10" height="110" fill={fill} />
      <rect x="128" y="30" width="10" height="110" fill={fill} />
      <rect x="8" y="48" width="144" height="8" fill={fill} />
      <rect x="2" y="22" width="156" height="9" fill={fill} />
      <path d="M-10 8 Q80 22 170 8 L166 18 Q80 30 -6 18 Z" fill={top} />
      <rect x="74" y="30" width="12" height="18" fill={top} />
    </g>
  );
}

function Seigaiha({ y0, rows = 3, w = 1600, stroke = '#000', r = 26 }) {
  const out = [];
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * (r * 0.55);
    const off = row % 2 ? r : 0;
    for (let x = -r + off; x < w + r; x += r * 2) {
      for (const k of [1, 0.66, 0.33]) {
        out.push(
          <path
            key={`${row}-${x}-${k}`}
            d={`M${x - r * k},${y} A${r * k},${r * k} 0 0 1 ${x + r * k},${y}`}
            fill={k === 1 ? '#fff' : 'none'}
            stroke={stroke}
            strokeWidth="2"
          />
        );
      }
    }
  }
  return <g>{out}</g>;
}

function Waves() {
  const crests = [];
  for (let i = 0; i < 9; i++) {
    const x = i * 185 - 20;
    const h = i % 3 === 1 ? 1.4 : 1;
    crests.push(
      <g key={i}>
        <path
          d={`M${x},250 C${x + 40},${250 - 80 * h} ${x + 125},${250 - 105 * h} ${x + 180},${250 - 45 * h} C${x + 140},${250 - 70 * h} ${x + 105},${250 - 45 * h} ${x + 122},${250 - 18 * h} C${x + 95},${250 - 25 * h} ${x + 90},${255} ${x + 120},260 L${x},260 Z`}
          fill="#000"
        />
        {[0, 1, 2, 3, 4].map((k) => (
          <circle key={k} cx={x + 132 + k * 11} cy={250 - 92 * h + k * 9} r={4 - k * 0.5} fill="#fff" />
        ))}
      </g>
    );
  }
  return (
    <g filter="url(#ink-emaki)">
      {crests}
      <Seigaiha y0={268} rows={3} />
      <circle cx="1350" cy="80" r="46" fill="#FF0000" />
    </g>
  );
}

function Blossoms() {
  const flowers = [
    [380, 120], [460, 70], [540, 150], [700, 90], [820, 130], [960, 60], [1080, 120], [1200, 80], [1320, 140], [620, 190], [1000, 190],
  ];
  return (
    <g filter="url(#ink-emaki)">
      <path
        d="M-20 300 C200 240 300 210 420 170 C560 120 640 150 760 110 C900 70 1000 120 1120 90 C1250 60 1380 110 1620 60"
        stroke="#000"
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M520 150 C560 200 600 210 640 200 M880 100 C920 160 980 180 1010 190 M1150 95 C1180 40 1220 30 1260 20" stroke="#000" strokeWidth="7" fill="none" strokeLinecap="round" />
      {flowers.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 23})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-13" rx="9" ry="13" transform={`rotate(${a})`} fill={i % 3 ? '#FF0000' : '#fff'} stroke="#000" strokeWidth="2" />
          ))}
          <circle r="4" fill="#000" />
        </g>
      ))}
    </g>
  );
}

function Mountain() {
  return (
    <g filter="url(#ink-emaki)">
      <circle cx="1180" cy="110" r="70" fill="#FF0000" />
      <path d="M260 300 L640 70 Q680 50 720 70 L1120 300 Z" fill="#4B5563" />
      <path d="M560 120 L640 70 Q680 50 720 70 L800 120 L760 112 L730 135 L700 112 L670 138 L640 112 L605 132 Z" fill="#fff" />
      {[
        [80, 140, 420],
        [900, 190, 500],
        [1050, 150, 300],
        [200, 220, 360],
      ].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height="10" rx="5" fill="#000" />
      ))}
      <path d="M0 300 Q400 270 800 296 T1600 290 L1600 320 L0 320 Z" fill="#000" />
    </g>
  );
}

// Bande de rouleau (emakimono) qui se déroule au scroll (variable CSS --p).
export function Emaki({ kind = 'vague', caption }) {
  return (
    <figure className="emaki" aria-hidden="true">
      <div className="emaki__paper">
        <svg viewBox="0 0 1600 320" preserveAspectRatio="xMidYMid slice" className="emaki__art">
          {kind === 'vague' && <Waves />}
          {kind === 'cerisier' && <Blossoms />}
          {kind === 'montagne' && <Mountain />}
        </svg>
        {caption && <span className="emaki__caption">{caption}</span>}
      </div>
      <span className="emaki__roller emaki__roller--l" />
      <span className="emaki__roller emaki__roller--r" />
    </figure>
  );
}
