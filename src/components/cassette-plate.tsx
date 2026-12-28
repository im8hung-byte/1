/** Measured drawing of the cassette. Bolts are in the edge. The face is ply, glass, or a door. The roof sits above. */

type Face = "SO" | "GL" | "DR" | "UP" | "FL" | "RF";

export function CassettePlate({ face = "SO", className = "" }: { face?: Face; className?: string }) {
  const tall = face !== "UP" && face !== "FL" && face !== "RF";
  const h = face === "UP" ? 104 : face === "FL" || face === "RF" ? 78 : 196;
  return (
    <svg viewBox={`0 0 120 ${h + 28}`} className={className} role="img" aria-label={label(face)}>
      <rect width="120" height={h + 28} fill="#f7f4ef" />
      {face === "FL" ? <Floor /> : face === "RF" ? <Roof /> : <Wall h={h} face={face} />}
      <text x="60" y={h + 18} textAnchor="middle" fontSize="8" fill="#6d645b" fontFamily="ui-sans-serif, system-ui">
        {tall ? "50 × 98 × 3½ in" : face === "UP" ? "50 × 26 × 3½ in" : face === "FL" ? "Ply, flush" : "Zinc, on top"}
      </text>
    </svg>
  );
}

function Wall({ h, face }: { h: number; face: "SO" | "GL" | "DR" | "UP" }) {
  return (
    <g>
      <rect x="18" y="8" width="84" height={h} fill="#e4c89a" stroke="#6a4630" strokeWidth="1.2" />
      <rect x="26" y="16" width="68" height={h - 16} fill={face === "DR" ? "#d7b48a" : "#f0d7ae"} />
      {face === "GL"
        ? [0, 1, 2, 3, 4].map((i) => <rect key={i} x="30" y={28 + i * ((h - 40) / 5)} width="60" height="3" fill="#9ec4d4" opacity="0.85" />)
        : null}
      {face === "DR" ? <rect x="34" y="24" width="52" height={h - 36} fill="#c4a574" stroke="#6a4630" strokeWidth="0.6" /> : null}
    </g>
  );
}

function Floor() {
  return (
    <g>
      <rect x="10" y="28" width="100" height="22" fill="#e4c89a" stroke="#6a4630" />
      <rect x="10" y="28" width="100" height="6" fill="#f0d7ae" />
      <text x="60" y="58" textAnchor="middle" fontSize="7" fill="#6d645b">one sheet, square, flush to the next</text>
    </g>
  );
}

function Roof() {
  return (
    <g>
      <rect x="14" y="36" width="92" height="14" fill="#c5cacd" stroke="#6a4630" />
      <rect x="8" y="30" width="6" height="26" fill="#c5cacd" stroke="#6a4630" />
      <rect x="106" y="30" width="6" height="26" fill="#c5cacd" stroke="#6a4630" />
      <text x="60" y="64" textAnchor="middle" fontSize="7" fill="#6d645b">added on top, not cut into the wall</text>
    </g>
  );
}

export function HouseStack({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 220" className={className} role="img" aria-label="Floor, lower cassette, short upper cassette, and a zinc roof set on top.">
      <rect width="280" height="220" fill="#f7f4ef" />
      <rect x="40" y="168" width="200" height="16" fill="#e4c89a" stroke="#6a4630" />
      <rect x="40" y="168" width="200" height="5" fill="#f0d7ae" />
      <rect x="70" y="78" width="140" height="90" fill="#e4c89a" stroke="#6a4630" />
      <rect x="82" y="90" width="116" height="66" fill="#f0d7ae" />
      <rect x="70" y="52" width="140" height="26" fill="#e4c89a" stroke="#6a4630" />
      <rect x="82" y="58" width="116" height="14" fill="#f0d7ae" />
      <rect x="62" y="36" width="156" height="12" fill="#c5cacd" stroke="#6a4630" />
      <rect x="74" y="36" width="4" height="12" fill="#4e575d" />
      <rect x="202" y="36" width="4" height="12" fill="#4e575d" />
      <rect x="54" y="30" width="8" height="24" fill="#c5cacd" stroke="#6a4630" />
      <rect x="218" y="30" width="8" height="24" fill="#c5cacd" stroke="#6a4630" />
      <rect x="58" y="168" width="8" height="16" fill="#6a4630" />
      <rect x="214" y="168" width="8" height="16" fill="#6a4630" />
      <text x="140" y="208" textAnchor="middle" fontSize="11" fill="#6d645b">floor, then the wall, then the short row, then the roof</text>
    </svg>
  );
}

function label(face: Face) {
  if (face === "GL") return "A glazed cassette. The bolts are in the timber edge.";
  if (face === "DR") return "A door cassette. The bolts are in the timber edge.";
  if (face === "UP") return "A short upper cassette.";
  if (face === "FL") return "A floor cassette. The ply is flush.";
  if (face === "RF") return "A roof cassette set on top, with its own sides.";
  return "A solid cassette. Plywood inside a timber frame. Bolts in the edge.";
}
