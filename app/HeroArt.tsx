// Drawings for the page: falling snow, a snowbank, the hat of names and the tree.
import type {CSSProperties} from 'react';
import {seededRandom} from './santaMath';

interface Flake {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  sway: number;
  rest: number;
}

function makeFlakes(count: number): Flake[] {
  const rand = seededRandom(1225);
  return Array.from({length: count}, () => {
    const size = 7 + rand() * 13;
    const duration = 7 + rand() * 10;
    return {
      left: rand() * 100,
      size,
      duration,
      delay: -rand() * duration,
      opacity: 0.45 + rand() * 0.55,
      sway: -40 + rand() * 80,
      rest: rand() * 600,
    };
  });
}

const FLAKES = makeFlakes(110);

/** One six-armed snowflake, drawn in a 24 by 24 box. */
const ARMS = [0, 60, 120, 180, 240, 300];
function FlakeShape({size}: {size: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
      <g stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" fill="none">
        {ARMS.map(a => (
          <g key={a} transform={`rotate(${a} 12 12)`}>
            <line x1={12} y1={12} x2={12} y2={2} />
            <line x1={12} y1={5.5} x2={9.5} y2={3.5} />
            <line x1={12} y1={5.5} x2={14.5} y2={3.5} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Gently falling snow. It stays still for people who ask for less motion. */
export function Snowfall() {
  return (
    <div className="santa-snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="santa-flake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--sway': `${f.sway}px`,
              '--rest': `${f.rest}px`,
            } as CSSProperties
          }
        >
          <FlakeShape size={f.size} />
        </span>
      ))}
    </div>
  );
}

/** A soft drift of snow along the bottom of the red banner. */
export function Snowbank() {
  return (
    <svg className="santa-snowbank" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 46 C120 20 220 62 360 40 C500 18 600 58 760 38 C900 20 1010 60 1160 36 C1280 18 1380 40 1440 30 L1440 90 L0 90 Z"
        fill="#ffffff"
        opacity="0.55"
      />
      <path
        d="M0 64 C140 40 260 78 420 58 C560 40 680 76 840 56 C980 40 1100 78 1250 56 C1340 44 1400 56 1440 52 L1440 90 L0 90 Z"
        fill="#fbf8f3"
      />
    </svg>
  );
}

/** The same drift, hanging down from the top of the green footer. */
export function FooterSnow() {
  return (
    <svg className="santa-footer-snow" viewBox="0 0 1440 50" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 0 L1440 0 L1440 18 C1360 34 1300 22 1220 30 C1120 42 1060 20 960 28 C860 36 800 46 700 30 C600 16 520 40 420 32 C320 24 260 44 160 30 C90 20 40 30 0 24 Z"
        fill="#fbf8f3"
      />
    </svg>
  );
}

function Paper({x, y, angle, name, bad}: {x: number; y: number; angle: number; name: string; bad?: boolean}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x={-42} y={-17} width={84} height={34} rx={4} fill="#ffffff" />
      <path d="M30 -17 L42 -5 L42 -17 Z" fill="#e6ddc9" />
      <text
        x={-3}
        y={6}
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize={17}
        fontWeight={700}
        fill={bad ? '#8c1515' : '#2e2d29'}
      >
        {name}
      </text>
    </g>
  );
}

function Star({x, y, r, className}: {x: number; y: number; r: number; className?: string}) {
  const points = Array.from({length: 10}, (_, i) => {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${x + rad * Math.cos(a)},${y + rad * Math.sin(a)}`;
  }).join(' ');
  return <polygon points={points} fill="#eaab00" className={className} />;
}

function Sparkle({x, y, s}: {x: number; y: number; s: number}) {
  return (
    <path
      className="santa-twinkle"
      d={`M${x} ${y - s} L${x + s * 0.25} ${y - s * 0.25} L${x + s} ${y} L${x + s * 0.25} ${y + s * 0.25} L${x} ${y + s} L${x - s * 0.25} ${y + s * 0.25} L${x - s} ${y} L${x - s * 0.25} ${y - s * 0.25} Z`}
      fill="#fff3c4"
    />
  );
}

/** The hat of names next to a decorated tree and presents. */
export function HatAndTree() {
  const ornaments: [number, number, string][] = [
    [282, 118, '#eaab00'],
    [318, 112, '#ffffff'],
    [262, 178, '#ffffff'],
    [300, 168, '#b1040e'],
    [340, 182, '#eaab00'],
    [244, 258, '#eaab00'],
    [286, 246, '#ffffff'],
    [326, 262, '#b1040e'],
    [366, 250, '#ffffff'],
  ];
  return (
    <svg
      className="santa-hero-art"
      viewBox="0 0 460 380"
      role="img"
      aria-label="A top hat with paper names flying out of it, one paper says Me, next to a decorated Christmas tree with presents underneath"
    >
      {/* Snowy ground */}
      <ellipse cx={230} cy={352} rx={226} ry={26} fill="#ffffff" opacity={0.9} />

      {/* Tree */}
      <g>
        <path d="M300 54 L246 134 L354 134 Z" fill="#175e54" stroke="#175e54" strokeWidth={10} strokeLinejoin="round" />
        <path d="M300 100 L226 204 L374 204 Z" fill="#175e54" stroke="#175e54" strokeWidth={10} strokeLinejoin="round" />
        <path d="M300 164 L204 288 L396 288 Z" fill="#175e54" stroke="#175e54" strokeWidth={10} strokeLinejoin="round" />
        {/* Darker right halves give the tree some depth */}
        <path d="M300 54 L354 134 L300 134 Z" fill="#0f4a42" />
        <path d="M300 100 L374 204 L300 204 Z" fill="#0f4a42" />
        <path d="M300 164 L396 288 L300 288 Z" fill="#0f4a42" />
        {/* Snow on the tips */}
        <ellipse cx={248} cy={136} rx={14} ry={5} fill="#ffffff" />
        <ellipse cx={352} cy={136} rx={14} ry={5} fill="#ffffff" />
        <ellipse cx={228} cy={206} rx={16} ry={5} fill="#ffffff" />
        <ellipse cx={372} cy={206} rx={16} ry={5} fill="#ffffff" />
        <ellipse cx={206} cy={290} rx={18} ry={6} fill="#ffffff" />
        <ellipse cx={394} cy={290} rx={18} ry={6} fill="#ffffff" />
        {/* Garland */}
        <path d="M262 120 Q300 140 340 118" fill="none" stroke="#eaab00" strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" />
        <path d="M244 188 Q300 214 358 186" fill="none" stroke="#eaab00" strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" />
        <path d="M222 268 Q300 300 380 266" fill="none" stroke="#eaab00" strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" />
        {ornaments.map(([x, y, c], i) => (
          <circle key={i} cx={x} cy={y} r={7.5} fill={c} stroke="#0f4a42" strokeWidth={1.5} />
        ))}
        <rect x={288} y={290} width={24} height={30} rx={3} fill="#6b4423" />
        <Star x={300} y={44} r={22} className="santa-twinkle" />
      </g>

      {/* Presents */}
      <g>
        <rect x={214} y={300} width={56} height={44} rx={4} fill="#fbf8f3" />
        <rect x={238} y={300} width={9} height={44} fill="#175e54" />
        <rect x={214} y={316} width={56} height={9} fill="#175e54" />
        <path d="M242 300 C228 286 222 298 242 300 C262 298 256 286 242 300 Z" fill="#175e54" />

        <rect x={326} y={308} width={66} height={38} rx={4} fill="#eaab00" />
        <rect x={354} y={308} width={10} height={38} fill="#ffffff" />
        <path d="M359 308 C344 294 338 306 359 308 C380 306 374 294 359 308 Z" fill="#ffffff" />

        <rect x={278} y={322} width={40} height={26} rx={3} fill="#ffffff" />
        <rect x={294} y={322} width={8} height={26} fill="#b1040e" />
      </g>

      {/* Hat */}
      <g>
        <path d="M58 300 L68 194 L152 194 L162 300 Z" fill="#2e2d29" />
        <ellipse cx={110} cy={194} rx={42} ry={11} fill="#4a4842" />
        <ellipse cx={110} cy={196} rx={34} ry={7} fill="#1c1b18" />
        <rect x={60} y={268} width={100} height={18} fill="#eaab00" />
        <ellipse cx={110} cy={302} rx={82} ry={16} fill="#1c1b18" />
        {/* Holly on the band */}
        <ellipse cx={128} cy={272} rx={12} ry={6} fill="#175e54" transform="rotate(-25 128 272)" />
        <ellipse cx={146} cy={272} rx={12} ry={6} fill="#175e54" transform="rotate(25 146 272)" />
        <circle cx={133} cy={279} r={4.5} fill="#b1040e" />
        <circle cx={141} cy={280} r={4.5} fill="#b1040e" />
        <circle cx={137} cy={274} r={4.5} fill="#b1040e" />
      </g>

      {/* Paper names flying out of the hat */}
      <path d="M100 186 C80 150 70 120 66 96" fill="none" stroke="#d2c295" strokeWidth={2} strokeDasharray="4 6" />
      <path d="M118 186 C124 150 140 116 160 82" fill="none" stroke="#d2c295" strokeWidth={2} strokeDasharray="4 6" />
      <Paper x={66} y={80} angle={-14} name="Hewan" />
      <Paper x={166} y={64} angle={12} name="Nahom" />
      <Paper x={116} y={138} angle={-4} name="Me?!" bad />
      <Paper x={46} y={160} angle={10} name="Betty" />

      <Sparkle x={228} y={36} s={9} />
      <Sparkle x={420} y={96} s={7} />
      <Sparkle x={196} y={196} s={6} />
      <Sparkle x={428} y={220} s={9} />
    </svg>
  );
}
