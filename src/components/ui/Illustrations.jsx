/* eslint-disable react/prop-types */
// Flat, warm illustrations for the design sheet's auth and support screens (inline SVG, no image files).

export function MarketScene({ className = "" }) {
  return (
    <svg viewBox="0 0 520 330" className={className} role="img" aria-label="Illustration of a local market street">
      <rect width="520" height="330" fill="#FBEDE6" />
      {/* buildings */}
      <rect x="20" y="60" width="110" height="200" rx="6" fill="#F2CDBB" />
      <rect x="390" y="40" width="110" height="220" rx="6" fill="#F2CDBB" />
      <rect x="140" y="90" width="90" height="170" rx="6" fill="#F7DCCE" />
      <rect x="300" y="80" width="90" height="180" rx="6" fill="#F7DCCE" />
      {[[40, 90], [80, 90], [40, 140], [80, 140], [410, 70], [450, 70], [410, 120], [450, 120]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="26" height="34" rx="13" fill="#FFF6F1" />
      ))}
      {/* bunting */}
      <path d="M0 40 Q130 90 260 50 T520 40" stroke="#C98A6B" strokeWidth="2" fill="none" />
      {[40, 90, 140, 190, 240, 300, 350, 400, 450].map((x, i) => (
        <path key={x} d={`M${x} ${58 + (i % 3) * 6} l10 0 l-5 14 Z`} fill={i % 2 ? "#D9532F" : "#F59E0B"} />
      ))}
      {/* ground */}
      <rect y="250" width="520" height="80" fill="#F0C3AB" />
      {/* stall left */}
      <path d="M30 200h150l-12-38H42Z" fill="#D9532F" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={36 + i * 28} y="162" width="14" height="38" fill="#FFF6F1" opacity="0.85" transform={`skewX(${i < 2 ? -3 : 3})`} />
      ))}
      <rect x="42" y="200" width="126" height="56" fill="#C98A6B" />
      <rect x="52" y="214" width="26" height="18" rx="3" fill="#EBA98C" />
      <rect x="86" y="214" width="26" height="18" rx="3" fill="#F59E0B" opacity="0.8" />
      <rect x="120" y="214" width="26" height="18" rx="3" fill="#EBA98C" />
      {/* stall right */}
      <path d="M340 200h150l-12-38H352Z" fill="#E8855F" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={346 + i * 28} y="162" width="14" height="38" fill="#FFF6F1" opacity="0.85" />
      ))}
      <rect x="352" y="200" width="126" height="56" fill="#C98A6B" />
      <circle cx="378" cy="224" r="9" fill="#D9532F" />
      <circle cx="402" cy="224" r="9" fill="#F59E0B" />
      <circle cx="426" cy="224" r="9" fill="#10B981" opacity="0.8" />
      {/* people */}
      {[[230, "#D9532F"], [270, "#121417"], [310, "#EBA98C"]].map(([x, c], i) => (
        <g key={i}>
          <circle cx={x} cy={196 - (i % 2) * 4} r="9" fill="#C98A6B" />
          <rect x={x - 10} y={206 - (i % 2) * 4} width="20" height="46" rx="9" fill={c} />
        </g>
      ))}
      <rect x="244" y="224" width="14" height="18" rx="2" fill="#FFF6F1" stroke="#C98A6B" />
    </svg>
  );
}

export function SupportScene({ className = "" }) {
  return (
    <svg viewBox="0 0 260 190" className={className} role="img" aria-label="Illustration of a support agent at a laptop">
      <circle cx="140" cy="100" r="78" fill="#F7DCCE" />
      <rect x="30" y="50" width="60" height="34" rx="10" fill="#FFF6F1" stroke="#D9532F" strokeWidth="2" />
      <path d="M44 62h32M44 72h20" stroke="#D9532F" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="120" cy="82" r="16" fill="#C98A6B" />
      <path d="M104 80a16 16 0 0 1 32 0" stroke="#121417" strokeWidth="5" fill="none" />
      <rect x="98" y="98" width="44" height="58" rx="16" fill="#D9532F" />
      <rect x="150" y="124" width="76" height="46" rx="6" fill="#FFF6F1" stroke="#121417" strokeWidth="2.5" />
      <circle cx="188" cy="147" r="5" fill="#D9532F" />
      <rect x="140" y="170" width="96" height="6" rx="3" fill="#121417" />
      <path d="M80 175h130" stroke="#121417" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M232 150c0-14 8-20 8-30" stroke="#10B981" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M236 130c-8-4-14 2-12 10 8 2 14-2 12-10Z" fill="#10B981" />
    </svg>
  );
}
