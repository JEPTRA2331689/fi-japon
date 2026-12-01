import { CarSil, ToriiSil, circuitD, circuitPoints } from './Ink.jsx';

// Trois estampes originales, 300 × 420. Chacune a sa couleur d'accent.
const smallCircuit = circuitD(circuitPoints(160));

function VText({ x, y, text, fill, size = 26 }) {
  return (
    <text x={x} y={y} fill={fill} fontFamily="'Noto Serif JP', serif" fontWeight="900" fontSize={size} style={{ writingMode: 'vertical-rl' }}>
      {text}
    </text>
  );
}

function Seal({ x, y, char, fill = '#FF0000', ink = '#fff', s = 34 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={s} height={s} fill={fill} />
      <text x={s / 2} y={s * 0.74} textAnchor="middle" fill={ink} fontFamily="'Noto Serif JP', serif" fontWeight="900" fontSize={s * 0.62}>
        {char}
      </text>
    </g>
  );
}

function Footer({ fill, label }) {
  return (
    <g fill={fill} fontFamily="Inter, sans-serif" fontWeight="900">
      <text x="18" y="398" fontSize="15" letterSpacing="-0.5">GRAND PRIX DU JAPON</text>
      <text x="282" y="398" fontSize="11" textAnchor="end">{label}</text>
    </g>
  );
}

function Aka() {
  return (
    <>
      <rect width="300" height="420" fill="#fff" />
      <circle cx="140" cy="150" r="98" fill="#FF0000" />
      {[[30, 120, 150], [120, 172, 170], [60, 214, 120]].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height="7" fill="#000" filter="url(#ink-soft)" />
      ))}
      <path d="M0 300 Q150 270 300 300" stroke="#000" strokeWidth="6" fill="none" filter="url(#ink)" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${-20 + k * 4} ${276 - k * 7} L${120 - k * 22} ${276 - k * 7}`} stroke="#000" strokeWidth="2" />
      ))}
      <CarSil x={70} y={240} s={0.95} fill="#000" accent="#FF0000" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${i * 46 - 10} 360 A23 23 0 0 1 ${i * 46 + 36} 360`} stroke="#000" strokeWidth="2" fill="none" />
      ))}
      <VText x={258} y={40} text="日本グランプリ" fill="#000" size={24} />
      <Seal x={20} y={24} char="赤" />
      <Footer fill="#000" label="AKA · 01" />
    </>
  );
}

function Ai() {
  const ind = '#1E3A8A';
  return (
    <>
      <rect width="300" height="420" fill="#fff" />
      <circle cx="232" cy="78" r="28" fill="#FF0000" />
      <path d={smallCircuit} transform="translate(20 40) scale(0.22)" stroke={ind} strokeWidth="18" fill="none" />
      <path
        d="M0 420 L0 300 C30 280 50 300 70 270 C95 235 70 190 110 160 C150 128 215 140 235 190 C215 170 185 172 178 198 C172 222 195 238 214 226 C200 255 160 258 140 236 C150 280 220 300 300 280 L300 420 Z"
        fill={ind}
        filter="url(#ink-soft)"
      />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${8 + k * 10} ${330 - k * 18} C${60 + k * 8} ${300 - k * 20} ${70 + k * 6} ${230 - k * 14} ${112 + k * 4} ${200 - k * 10}`} stroke="#fff" strokeWidth="2.5" fill="none" />
      ))}
      {[[112, 158], [128, 148], [146, 142], [165, 140], [184, 144], [202, 152], [218, 164], [230, 180]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y - 6} r={5 - i * 0.35} fill="#fff" stroke={ind} strokeWidth="1.5" />
      ))}
      <CarSil x={150} y={262} s={0.62} fill="#000" accent="#FF0000" wheel="#000" />
      <VText x={22} y={190} text="波" fill="#000" size={34} />
      <Seal x={250} y={330} char="藍" fill="#FF0000" />
      <rect x="0" y="372" width="300" height="48" fill="#fff" />
      <Footer fill={ind} label="AI · 02" />
    </>
  );
}

function Kin() {
  const gold = '#C9A227';
  return (
    <>
      <rect width="300" height="420" fill="#000" />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect key={i} x={i % 2 ? 0 : 40} y={70 + i * 20} width={120 + ((i * 53) % 140)} height="2" fill={gold} opacity="0.7" />
      ))}
      <ToriiSil x={70} y={70} s={1.0} fill={gold} top={gold} />
      <circle cx="150" cy="40" r="16" fill="#FF0000" />
      <CarSil x={60} y={252} s={0.9} fill="#FF0000" wheel="#fff" accent={gold} />
      <path d="M0 316 L300 316" stroke={gold} strokeWidth="3" />
      {[[40, 110], [230, 150], [200, 90], [60, 200], [250, 230], [120, 120]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="5" ry="3" fill="#FF9AAE" transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
      <VText x={262} y={60} text="鳥居" fill={gold} size={28} />
      <Seal x={20} y={330} char="金" />
      <Footer fill={gold} label="KIN · 03" />
    </>
  );
}

export default function PosterArt({ id, title }) {
  return (
    <svg viewBox="0 0 300 420" role="img" aria-label={`Affiche : ${title}`} className="poster-art">
      {id === 'aka' && <Aka />}
      {id === 'ai' && <Ai />}
      {id === 'kin' && <Kin />}
    </svg>
  );
}
