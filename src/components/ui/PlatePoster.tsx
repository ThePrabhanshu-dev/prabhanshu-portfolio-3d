/**
 * Grid-view poster plates. Each project gets its own flat editorial poster
 * drawn in SVG, so the grid has real art without eight extra WebGL contexts.
 */

type PlatePosterProps = {
  plate: number;
  className?: string;
  title: string;
};

const GRAPH = '#161614';
const BONE = '#eae6df';
const SAND = '#b79c78';
const VERM = '#e04a2a';

function hash(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function Contours() {
  return (
    <g>
      <rect width="400" height="300" fill="#26221b" />
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse
          key={i}
          cx={150 + i * 4}
          cy={160 - i * 3}
          rx={28 + i * 23}
          ry={20 + i * 17}
          fill="none"
          stroke={i % 3 === 0 ? BONE : '#a58d69'}
          strokeOpacity={i % 3 === 0 ? 0.85 : 0.55}
          strokeWidth={i % 3 === 2 ? 1.8 : 1}
          transform={`rotate(${-16 + i * 2.2} 200 160)`}
        />
      ))}
      <path d="M300 62 v26 M287 75 h26" stroke={VERM} strokeWidth="2" />
      <circle cx="300" cy="75" r="17" fill="none" stroke={VERM} strokeWidth="1.4" />
      <text x="20" y="282" fill={BONE} fillOpacity="0.7" fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.6">
        26.22 N / 81.24 E
      </text>
    </g>
  );
}

function Grid() {
  const cols = 8;
  const rows = 6;
  const padX = 12;
  const cellW = (400 - padX * 2) / cols;
  const cellH = 232 / rows;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = hash(c, r);
      const live = h > 0.58;
      const hot = h > 0.9;
      cells.push(
        <rect
          key={`${c}-${r}`}
          x={padX + c * cellW}
          y={14 + r * cellH}
          width={cellW - 8}
          height={cellH - 9}
          fill={hot ? VERM : live ? '#34322d' : '#1d1c19'}
        />,
      );
    }
  }
  return (
    <g>
      <rect width="400" height="300" fill={GRAPH} />
      {cells}
      <rect x="12" y="256" width="150" height="4" fill={BONE} fillOpacity="0.8" />
      <rect x="12" y="268" width="92" height="4" fill={BONE} fillOpacity="0.3" />
      <text x="296" y="278" fill={BONE} fillOpacity="0.65" fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.6">
        18 CAT
      </text>
    </g>
  );
}

function Horizon() {
  return (
    <g>
      <rect width="400" height="300" fill="#25231f" />
      <rect y="0" width="400" height="160" fill="#34302a" />
      <circle cx="272" cy="132" r="52" fill={VERM} />
      <circle cx="272" cy="132" r="32" fill="#f1ede6" />
      <rect y="160" width="400" height="140" fill="#141311" />
      {Array.from({ length: 13 }, (_, i) => {
        const y = 170 + i * 8.5 + i * i * 0.35;
        const half = 26 + i * 9;
        const split = 8 + i * 2.4;
        return (
          <g key={i}>
            <rect x={272 - half} y={y} width={half - split} height={2.4} fill={VERM} fillOpacity={0.85 - i * 0.04} />
            <rect x={272 + split} y={y} width={half - split} height={2.4} fill={VERM} fillOpacity={0.85 - i * 0.04} />
            <rect x={40 + i * 6} y={y + 2} width={90 - i * 4} height={1.4} fill={BONE} fillOpacity="0.16" />
          </g>
        );
      })}
      <rect y="262" width="400" height="38" fill="#0f0e0d" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={14 + i * 46} y="279" width="22" height="3" fill={BONE} fillOpacity="0.8" />
      ))}
    </g>
  );
}

function Rails() {
  const vx = 200;
  const vy = 104;
  return (
    <g>
      <rect width="400" height="300" fill="#161311" />
      <ellipse cx={vx} cy={vy + 14} rx="150" ry="62" fill={VERM} fillOpacity="0.2" />
      {Array.from({ length: 13 }, (_, i) => {
        const bx = -260 + i * 76;
        const t = 0.22 + hash(i, 4) * 0.5;
        const ex = vx + (bx - vx) * t;
        const ey = vy + (300 - vy) * t;
        return (
          <g key={i}>
            <line x1={vx} y1={vy} x2={bx} y2="300" stroke={BONE} strokeOpacity={0.42} strokeWidth="1.1" />
            <circle cx={ex} cy={ey} r={2.6 + t * 4} fill={VERM} />
            <circle cx={ex} cy={ey} r={8 + t * 9} fill="none" stroke={VERM} strokeOpacity="0.35" />
          </g>
        );
      })}
      <circle cx={vx} cy={vy} r="15" fill={BONE} />
      <rect y="288" width="400" height="12" fill={GRAPH} />
      {Array.from({ length: 25 }, (_, i) => (
        <rect key={i} x={i * 16 + 3} y="292" width="7" height="4" fill={BONE} fillOpacity="0.55" />
      ))}
    </g>
  );
}

function Dunes() {
  return (
    <g>
      <defs>
        <linearGradient id="pp-dune-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfc7b7" />
          <stop offset="100%" stopColor="#efeae0" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#pp-dune-sky)" />
      <circle cx="118" cy="92" r="40" fill={VERM} />
      <path d="M0 168 C 70 130, 130 150, 190 172 S 320 190, 400 150 V300 H0 Z" fill="#b39c7c" />
      <path d="M0 196 C 80 170, 150 186, 220 206 S 340 216, 400 188 V300 H0 Z" fill="#7d6b55" />
      <path d="M0 228 C 60 210, 130 224, 200 240 S 330 250, 400 226 V300 H0 Z" fill="#4b3f33" />
      <path d="M0 262 C 90 248, 160 260, 240 272 S 350 276, 400 262 V300 H0 Z" fill="#231d18" />
      <path d="M206 236 C 226 226, 250 220, 276 214" stroke={VERM} strokeWidth="2.4" fill="none" />
      <text x="20" y="30" fill={GRAPH} fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.6">
        TRAIL 05 / LONG DUSK
      </text>
    </g>
  );
}

function Rings() {
  return (
    <g>
      <rect width="400" height="300" fill="#141210" />
      <ellipse cx="200" cy="150" rx="160" ry="96" fill={VERM} fillOpacity="0.14" />
      {[56, 86, 116, 146].map((r, i) => (
        <ellipse
          key={r}
          cx="200"
          cy="150"
          rx={r * 1.28}
          ry={r * 0.72}
          fill="none"
          stroke={i === 1 ? VERM : BONE}
          strokeOpacity={i === 1 ? 0.95 : 0.5}
          strokeWidth={i === 2 ? 2.2 : 1.2}
          strokeDasharray={i % 2 === 0 ? '18 9' : 'none'}
        />
      ))}
      <circle cx="200" cy="150" r="11" fill={VERM} />
      <circle cx="200" cy="150" r="20" fill="none" stroke={BONE} strokeOpacity="0.7" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={30 + i * 88}
          y1={12 + i * 9}
          x2={66 + i * 88}
          y2={40 + i * 9}
          stroke={BONE}
          strokeOpacity="0.42"
          strokeWidth="1.6"
        />
      ))}
      <text x="300" y="286" fill={BONE} fillOpacity="0.7" fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.6">
        12 / 03 / 01
      </text>
    </g>
  );
}

function Steps() {
  const blocks = [
    { x: 16, w: 92, top: 226 },
    { x: 128, w: 56, top: 198 },
    { x: 204, w: 84, top: 236 },
    { x: 304, w: 70, top: 204 },
  ];
  return (
    <g>
      <rect width="400" height="300" fill="#151513" />
      <rect y="262" width="400" height="38" fill="#0f0f0e" />
      {blocks.map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={b.top} width={b.w} height="44" fill="#24231f" />
          <rect x={b.x} y={b.top} width={b.w} height="4" fill={BONE} />
        </g>
      ))}
      <rect x="186" y="150" width="24" height="24" fill={BONE} />
      <rect x="192" y="156" width="12" height="12" fill={VERM} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={140 - i * 22} y={160 - i * 2} width="16" height="2.4" fill={SAND} fillOpacity={0.8 - i * 0.22} />
      ))}
      <path d="M0 262 H400" stroke={BONE} strokeOpacity="0.3" />
      <text x="20" y="34" fill={BONE} fillOpacity="0.75" fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.6">
        60 FPS / FIXED STEP
      </text>
    </g>
  );
}

function Columns() {
  const bars = Array.from({ length: 12 }, (_, i) => ({
    y: 118 + i * 11.5,
    w: 250 - hash(i, 2) * 70 - (i === 3 || i === 8 ? 90 : 0),
  }));
  return (
    <g>
      <rect width="400" height="300" fill="#f1ede6" />
      <rect x="22" y="22" width="230" height="34" fill={GRAPH} />
      <rect x="22" y="70" width="120" height="8" fill={GRAPH} fillOpacity="0.55" />
      <line x1="22" y1="92" x2="378" y2="92" stroke={GRAPH} strokeOpacity="0.4" />
      {bars.map((b, i) => (
        <rect key={i} x="22" y={b.y} width={b.w} height="4.2" fill={GRAPH} fillOpacity="0.78" />
      ))}
      <path d="M22 262 C 70 250, 140 270, 250 252 S 330 244, 372 254" stroke={VERM} strokeWidth="3" fill="none" />
      <rect x="352" y="20" width="26" height="14" fill={GRAPH} />
      <text x="330" y="286" fill={GRAPH} fontFamily="'JetBrains Mono Variable', monospace" fontSize="11" letterSpacing="1.6">
        p. 01
      </text>
    </g>
  );
}

const PLATES = [Contours, Grid, Horizon, Rails, Dunes, Rings, Steps, Columns];

export function PlatePoster({ plate, className = '', title }: PlatePosterProps) {
  const Plate = PLATES[((plate % PLATES.length) + PLATES.length) % PLATES.length];
  return (
    <svg
      className={`plate ${className}`.trim()}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${title} poster plate`}
    >
      <Plate />
    </svg>
  );
}
