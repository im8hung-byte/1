import type { PanelCode } from "@/lib/catalog";

const timber = "#8a5a36";
const ply = "#f0e2c8";
const ink = "#2a241e";
const zinc = "#aeb4b6";
const lap = "#8e9498";
const glass = "#d7e6ea";

/** A cassette drawn to the rule: bolts never on the face. The roof is a cover. The floor is one flush sheet. */
export function CassetteFace({ code, className = "h-full w-full" }: { code: PanelCode; className?: string }) {
  if (code === "FL") {
    return (
      <svg viewBox="0 0 98 50" className={className} aria-hidden>
        <rect width="98" height="50" fill={ply} />
        <rect x="0.6" y="0.6" width="96.8" height="48.8" fill="none" stroke={timber} strokeWidth="1.2" />
      </svg>
    );
  }
  if (code === "RF") {
    return (
      <svg viewBox="0 0 98 28" className={className} aria-hidden>
        <rect width="98" height="28" fill={zinc} />
        <rect width="8" height="28" fill={lap} />
        <rect x="90" width="8" height="28" fill={lap} />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${i * 6 + 3} 0 v28`} stroke="#fff" strokeOpacity="0.35" />
        ))}
      </svg>
    );
  }
  const h = code === "UP" ? 26 : 98;
  return (
    <svg viewBox={`0 0 50 ${h}`} className={className} aria-hidden>
      <rect width="50" height={h} fill={timber} />
      <rect x="3.5" y="3.5" width="43" height={h - 7} fill={ply} />
      {code === "GL"
        ? Array.from({ length: code === "GL" && h > 40 ? 7 : 3 }, (_, i) => (
            <rect key={i} x="6" y={8 + i * (h / 9)} width="38" height="3.2" fill={glass} stroke={timber} strokeWidth="0.4" />
          ))
        : null}
      {code === "DR" ? (
        <>
          <rect x="8" y="8" width="34" height={h - 16} fill="#e7d3b0" stroke={timber} strokeWidth="0.8" />
          <rect x="46.2" y={h * 0.28} width="2.2" height="6" fill="#5c4636" />
          <rect x="46.2" y={h * 0.62} width="2.2" height="6" fill="#5c4636" />
        </>
      ) : null}
      {code === "SV" ? <rect x="14" y={h * 0.35} width="22" height={h * 0.28} fill="#e7d3b0" stroke={timber} strokeWidth="0.7" /> : null}
    </svg>
  );
}

/** Front of a house: whole lower cassettes, whole upper cassettes, a roof added above them. */
export function HouseFace({ className = "w-full" }: { className?: string }) {
  const bays = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 420 300" className={className} role="img" aria-label="Four lower cassettes, four upper cassettes, and a zinc roof set on top.">
      <rect width="420" height="300" fill="#f7f4ef" />
      <path d="M0 250 C80 236 140 242 210 232 C280 222 340 228 420 214 V300 H0 Z" fill="#d9e0d4" />
      <rect x="36" y="168" width="14" height="82" fill="#6a4630" />
      <rect x="370" y="168" width="14" height="82" fill="#6a4630" />
      {bays.map((i) => (
        <g key={i} transform={`translate(${58 + i * 78} 78)`}>
          <rect width="70" height="36" fill={timber} />
          <rect x="5" y="5" width="60" height="26" fill={ply} />
          <rect y="40" width="70" height="128" fill={timber} />
          <rect x="5" y="46" width="60" height="116" fill={i === 2 ? "#e7d3b0" : ply} />
          {i === 1
            ? [0, 1, 2, 3, 4].map((n) => <rect key={n} x="10" y={58 + n * 18} width="50" height="6" fill={glass} />)
            : null}
        </g>
      ))}
      <rect x="40" y="48" width="340" height="22" fill={zinc} />
      <rect x="40" y="48" width="22" height="22" fill={lap} />
      <rect x="358" y="48" width="22" height="22" fill={lap} />
      <text x="40" y="286" fill={ink} fontSize="13" fontFamily="Georgia, serif">
        The roof sits on the wall. It does not cut it.
      </text>
    </svg>
  );
}
