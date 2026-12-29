/**
 * Editorial fallback for the hero sculpture.
 * Used when WebGL is unavailable or the visitor prefers reduced motion:
 * a static technical schematic of the same Index Dial, drawn as SVG.
 */

const CX = 300;
const CY = 300;

function ticks(count: number, r0: number, r1: number, width: number, color: string, longEvery: number) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % longEvery === 0;
    const rIn = long ? r0 - 10 : r0;
    const accent = i % (longEvery * 3) === 0;
    return (
      <line
        key={`${count}-${i}`}
        x1={CX + Math.cos(a) * rIn}
        y1={CY + Math.sin(a) * rIn}
        x2={CX + Math.cos(a) * r1}
        y2={CY + Math.sin(a) * r1}
        stroke={accent ? '#e04a2a' : color}
        strokeWidth={accent ? width * 1.6 : width}
      />
    );
  });
}

export function FallbackArtifact({ caption }: { caption: string }) {
  return (
    <figure className="fallback-artifact" aria-label={`${caption}. Static schematic drawing.`}>
      <svg viewBox="0 0 600 600" role="img" aria-hidden="true">
        <defs>
          <radialGradient id="fa-bg" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#26251f" />
            <stop offset="100%" stopColor="#121210" />
          </radialGradient>
          <radialGradient id="fa-ceramic" cx="38%" cy="32%" r="80%">
            <stop offset="0%" stopColor="#f4eee2" />
            <stop offset="70%" stopColor="#ddd3c0" />
            <stop offset="100%" stopColor="#bdb19b" />
          </radialGradient>
        </defs>

        <circle cx={CX} cy={CY} r={262} fill="url(#fa-bg)" stroke="rgba(234,230,223,0.14)" />
        <circle cx={CX} cy={CY} r={238} fill="#1b1b17" stroke="rgba(234,230,223,0.2)" />
        {ticks(90, 212, 236, 1, '#8f897d', 5)}
        <circle cx={CX} cy={CY} r={186} fill="#5d584f" stroke="rgba(0,0,0,0.5)" />
        {ticks(60, 168, 186, 1.1, '#201e1a', 5)}
        <circle cx={CX} cy={CY} r={148} fill="#1a1a16" stroke="rgba(234,230,223,0.22)" />
        <circle cx={CX} cy={CY} r={116} fill="rgba(234,230,223,0.06)" stroke="#c8c1b3" strokeWidth={9} />

        {/* stacked ceramic prisms, offset like the 3D sculpture */}
        <rect x={CX - 82} y={CY - 82} width={164} height={164} rx={4} transform={`rotate(35 ${CX} ${CY})`} fill="url(#fa-ceramic)" />
        <rect x={CX - 52} y={CY - 52} width={104} height={104} rx={3} transform={`rotate(15 ${CX} ${CY})`} fill="url(#fa-ceramic)" />
        <rect x={CX - 28} y={CY - 28} width={56} height={56} rx={2} transform={`rotate(-30 ${CX} ${CY})`} fill="url(#fa-ceramic)" />
        <circle cx={CX + 4} cy={CY + 3} r={9} fill="#e04a2a" />

        {/* index blade on the rim */}
        <rect x={CX - 5} y={CY - 262} width={10} height={32} fill="#e04a2a" />

        {/* dimension lines */}
        <g stroke="rgba(234,230,223,0.38)" strokeWidth={1} fill="none">
          <path d="M 38 300 H 62 M 538 300 H 562" />
          <path d="M 50 292 V 308 M 550 292 V 308" />
          <path d="M 300 40 V 56" />
          <path d="M 470 92 L 432 150" strokeDasharray="2 4" />
          <path d="M 132 470 L 176 420" strokeDasharray="2 4" />
        </g>
        <g fill="#9c978c" fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.4">
          <text x={50} y={282}>Ø 5.10</text>
          <text x={312} y={54}>0°</text>
          <text x={474} y={88}>BLADE / SIGNAL</text>
          <text x={44} y={486}>CERAMIC × 3</text>
          <text x={44} y={502} fill="#6f6b62">GLASS LENS / ANODISED RINGS</text>
        </g>
      </svg>
      <figcaption className="mono-label">{caption} — static schematic</figcaption>
    </figure>
  );
}
