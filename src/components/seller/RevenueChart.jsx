/* eslint-disable react/prop-types */

// Smooth line + soft area, drawn with plain SVG (no chart library needed for 7 points).
const W = 600, H = 220, PAD = { l: 8, r: 12, t: 16, b: 28 };

function smoothPath(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export default function RevenueChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const x = (i) => PAD.l + (i * (W - PAD.l - PAD.r)) / (data.length - 1);
  const y = (v) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  const pts = data.map((d, i) => [x(i), y(d.value)]);
  const line = smoothPath(pts);
  const area = `${line} L${x(data.length - 1)},${H - PAD.b} L${x(0)},${H - PAD.b} Z`;
  const summary = data.map((d) => `${d.label}: ₹${d.value.toLocaleString("en-IN")}`).join(", ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Revenue for the last 7 days. ${summary}`}>
      {[0, 1, 2, 3].map((i) => {
        const gy = PAD.t + (i * (H - PAD.t - PAD.b)) / 3;
        return <line key={i} x1={PAD.l} x2={W - PAD.r} y1={gy} y2={gy} className="stroke-slate-200 dark:stroke-white/10" strokeWidth="1" />;
      })}
      <path d={area} fill="#D9532F" opacity="0.12" />
      <path d={line} fill="none" stroke="#D9532F" strokeWidth="2.5" strokeLinecap="round" />
      {pts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r={i === pts.length - 1 ? 5 : 3.5} fill="#D9532F" className="stroke-white dark:stroke-[#181B20]" strokeWidth="2" />
      ))}
      {data.map((d, i) => (
        <text key={d.label + i} x={x(i)} y={H - 8} textAnchor="middle" className="fill-slate-400" fontSize="12">{d.label}</text>
      ))}
    </svg>
  );
}
