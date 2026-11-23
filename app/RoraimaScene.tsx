/*
 * Cenário ilustrado de Roraima ao entardecer, desenhado em SVG:
 * Monte Roraima e Kukenán (tepuis) ao fundo, névoa no topo do monte,
 * o lavrado com buritizais em primeiro plano e o Rio Branco refletindo o sol.
 * Os raios de luz em leque lembram o traçado radial de Boa Vista.
 * Cada camada é um SVG separado para permitir parallax por CSS (var --d).
 */

const VB = '0 0 1600 1000';

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const r1 = rng(7);
const STARS = Array.from({ length: 140 }, () => ({
  x: r1() * 1600,
  y: r1() * 470,
  r: r1() * 1.3 + 0.3,
  o: r1() * 0.6 + 0.25,
  t: (r1() * 6).toFixed(2),
}));

const RAYS = Array.from({ length: 22 }, (_, i) => {
  const a = (-180 + (i + 0.5) * (180 / 22)) * (Math.PI / 180);
  const w = 0.022;
  const L = 1500;
  const cx = 1080;
  const cy = 690;
  return `M${cx} ${cy} L${(cx + Math.cos(a - w) * L).toFixed(1)} ${(cy + Math.sin(a - w) * L).toFixed(1)} L${(cx + Math.cos(a + w) * L).toFixed(1)} ${(cy + Math.sin(a + w) * L).toFixed(1)} Z`;
});

function buriti(x: number, y: number, h: number, s: number, lean: number, seed: number) {
  const rand = rng(seed);
  const tx = x + lean;
  const ty = y - h;
  const trunk = `M${x - 3 * s} ${y} Q${x + lean * 0.4} ${y - h * 0.55} ${tx - 1.6 * s} ${ty} L${tx + 1.6 * s} ${ty} Q${x + lean * 0.4 + 4 * s} ${y - h * 0.55} ${x + 3 * s} ${y} Z`;
  const leaves: string[] = [];
  for (let i = 0; i < 19; i += 1) {
    const deg = -195 + i * 11 + (rand() - 0.5) * 8;
    const a = (deg * Math.PI) / 180;
    const L = (34 + rand() * 12) * s;
    const ex = tx + Math.cos(a) * L;
    const ey = ty + Math.sin(a) * L + Math.abs(Math.cos(a)) * 16 * s;
    const cx = tx + Math.cos(a) * L * 0.55;
    const cy = ty + Math.sin(a) * L * 0.55 - 6 * s;
    leaves.push(`M${tx.toFixed(1)} ${ty.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    // folíolos do leque
    for (let k = 0; k < 3; k += 1) {
      const t = 0.55 + k * 0.17;
      const px = tx + (ex - tx) * t;
      const py = ty + (ey - ty) * t;
      const fa = a + (k % 2 ? 0.5 : -0.5);
      leaves.push(`M${px.toFixed(1)} ${py.toFixed(1)} l${(Math.cos(fa) * 9 * s).toFixed(1)} ${(Math.sin(fa) * 9 * s + 4 * s).toFixed(1)}`);
    }
  }
  const skirt: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    const off = (i - 3) * 2.6 * s;
    skirt.push(`M${(tx + off).toFixed(1)} ${(ty + 2 * s).toFixed(1)} q${(off * 0.4).toFixed(1)} ${(10 * s).toFixed(1)} ${(off * 0.2).toFixed(1)} ${(20 + rand() * 8) * s}`);
  }
  return { trunk, leaves: leaves.join(' '), skirt: skirt.join(' ') };
}

const PALMS_FAR = [
  buriti(120, 790, 120, 1.0, 6, 11),
  buriti(205, 795, 96, 0.85, -5, 12),
  buriti(470, 800, 105, 0.9, 4, 13),
  buriti(560, 805, 80, 0.7, -3, 14),
  buriti(1390, 798, 112, 0.95, -6, 15),
  buriti(1470, 802, 88, 0.8, 4, 16),
];

const PALMS_NEAR = [
  buriti(40, 960, 280, 2.2, 14, 21),
  buriti(255, 975, 215, 1.75, -10, 22),
  buriti(1530, 965, 300, 2.3, -16, 23),
];

function Svg({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export default function RoraimaScene() {
  return (
    <div className="scene" aria-hidden="true">
      {/* Céu, sol e estrelas */}
      <div className="scene-layer" style={{ '--d': 0.08 } as React.CSSProperties}>
        <Svg>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000c2b" />
              <stop offset=".38" stopColor="#00226a" />
              <stop offset=".6" stopColor="#0a47a6" />
              <stop offset=".72" stopColor="#3f6fbf" />
              <stop offset=".8" stopColor="#f2b705" />
              <stop offset="1" stopColor="#ffd400" />
            </linearGradient>
            <radialGradient id="sun" cx="1080" cy="690" r="520" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff6c2" />
              <stop offset=".08" stopColor="#ffe14d" />
              <stop offset=".25" stopColor="#ffc400" stopOpacity=".75" />
              <stop offset=".6" stopColor="#ff9d00" stopOpacity=".18" />
              <stop offset="1" stopColor="#ff9d00" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ray" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffe066" stopOpacity=".5" />
              <stop offset=".7" stopColor="#ffe066" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1600" height="1000" fill="url(#sky)" />
          <g className="stars">
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.r.toFixed(2)} fill="#fff" opacity={s.o.toFixed(2)} style={{ animationDelay: `${s.t}s` }} />
            ))}
          </g>
          <g className="rays">
            {RAYS.map((d, i) => <path key={i} d={d} fill="url(#ray)" opacity={i % 2 ? 0.35 : 0.6} />)}
          </g>
          <circle className="sun-glow" cx="1080" cy="690" r="520" fill="url(#sun)" />
          <circle cx="1080" cy="690" r="64" fill="#fff3b0" opacity=".95" />
          {/* Estrela da bandeira de Roraima */}
          <path className="flag-star" d="M300 150 l11 34 h36 l-29 21 11 34 -29 -21 -29 21 11 -34 -29 -21 h36z" fill="#ffd400" />
        </Svg>
      </div>

      {/* Monte Roraima e Kukenán */}
      <div className="scene-layer" style={{ '--d': 0.22 } as React.CSSProperties}>
        <Svg>
          <defs>
            <linearGradient id="tepui" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a62c4" />
              <stop offset=".35" stopColor="#11408f" />
              <stop offset="1" stopColor="#06235c" />
            </linearGradient>
            <linearGradient id="tepuiFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3463b5" />
              <stop offset="1" stopColor="#173f8a" />
            </linearGradient>
            <linearGradient id="rim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd400" stopOpacity="0" />
              <stop offset=".55" stopColor="#ffd400" stopOpacity=".95" />
              <stop offset="1" stopColor="#ffd400" stopOpacity=".2" />
            </linearGradient>
            <filter id="blur18"><feGaussianBlur stdDeviation="18" /></filter>
          </defs>
          {/* Kukenán */}
          <path d="M180 760 L300 690 L338 560 L352 520 L372 508 L640 500 L662 515 L676 560 L712 680 L820 760 Z" fill="url(#tepuiFar)" opacity=".8" />
          <path d="M372 508 L640 500" stroke="url(#rim)" strokeWidth="3" opacity=".6" />
          {/* Monte Roraima */}
          <path d="M640 780 L770 700 L812 590 L838 500 L858 462 L880 448 L1000 444 L1120 438 L1290 436 L1336 446 L1356 470 L1384 548 L1420 650 L1560 780 Z" fill="url(#tepui)" />
          <g stroke="#9fc0ff" strokeOpacity=".09" strokeWidth="2">
            {[880, 912, 950, 990, 1030, 1074, 1118, 1160, 1204, 1246, 1290, 1330].map((x, i) => (
              <path key={x} d={`M${x} ${448 - (i % 3)} L${x + (i % 2 ? 6 : -4)} ${560 + (i % 4) * 22}`} />
            ))}
          </g>
          <path d="M858 462 L880 448 L1000 444 L1120 438 L1290 436 L1336 446" fill="none" stroke="url(#rim)" strokeWidth="4" strokeLinecap="round" />
          {/* Névoa característica do topo do monte */}
          <g className="mist" filter="url(#blur18)" fill="#dbe8ff">
            <ellipse cx="960" cy="452" rx="150" ry="20" opacity=".35" />
            <ellipse cx="1230" cy="444" rx="120" ry="16" opacity=".28" />
            <ellipse cx="480" cy="510" rx="110" ry="14" opacity=".25" />
          </g>
        </Svg>
      </div>

      {/* Colinas, rio e buritis distantes */}
      <div className="scene-layer" style={{ '--d': 0.4 } as React.CSSProperties}>
        <Svg>
          <defs>
            <linearGradient id="hills" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b5a43" />
              <stop offset="1" stopColor="#03291f" />
            </linearGradient>
            <linearGradient id="river" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd400" stopOpacity=".1" />
              <stop offset=".5" stopColor="#ffe680" stopOpacity=".9" />
              <stop offset="1" stopColor="#ffd400" stopOpacity=".15" />
            </linearGradient>
          </defs>
          <path d="M0 800 C160 760 300 770 460 790 S760 760 900 780 1200 770 1360 790 1520 770 1600 780 V1000 H0Z" fill="url(#hills)" />
          <path className="river" d="M-20 870 C260 830 520 850 760 838 S1180 812 1620 846 L1620 866 C1200 836 980 860 760 864 S300 868 -20 900Z" fill="url(#river)" />
          <g fill="#022218">
            {PALMS_FAR.map((p, i) => (
              <g key={i}>
                <path d={p.trunk} />
                <path d={p.leaves} stroke="#022218" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d={p.skirt} stroke="#06301f" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              </g>
            ))}
          </g>
        </Svg>
      </div>

      {/* Lavrado em primeiro plano */}
      <div className="scene-layer" style={{ '--d': 0.7 } as React.CSSProperties}>
        <Svg>
          <defs>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#043524" />
              <stop offset="1" stopColor="#001a4d" />
            </linearGradient>
          </defs>
          <path d="M0 900 C220 870 420 905 640 892 S1060 870 1260 890 1480 880 1600 870 V1000 H0Z" fill="url(#ground)" />
          <g fill="#011a12">
            {PALMS_NEAR.map((p, i) => (
              <g key={i}>
                <path d={p.trunk} />
                <path d={p.leaves} stroke="#011a12" strokeWidth="5" strokeLinecap="round" fill="none" />
                <path d={p.skirt} stroke="#03261a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              </g>
            ))}
          </g>
        </Svg>
      </div>

      <div className="scene-fade" />
      <div className="scene-grain" />
    </div>
  );
}
