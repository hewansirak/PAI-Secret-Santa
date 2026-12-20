// One SIMULATED party drawn as a ring: an arrow goes from each giver to the
// person they buy for. Bad papers are red.
import {useMemo, useState} from 'react';
import {FaRedoAlt} from 'react-icons/fa';
import {countBad, drawHat, isBad, makeGroup, seededRandom} from './santaMath';

const NAMES = ['Hewan', 'Nahom', 'Nati', 'Betty', 'Abigail', 'Selam', 'Dawit', 'Liya', 'Yonas', 'Meron'];
const N = NAMES.length;
const CX = 245;
const CY = 235;
const R = 170;
const NODE = 37;
const GREEN = '#175e54';
const RED = '#b1040e';

function spot(i: number): [number, number] {
  const a = (2 * Math.PI * i) / N - Math.PI / 2;
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
}

export default function RingDiagram() {
  const [round, setRound] = useState(0);
  const [couplesOn, setCouplesOn] = useState(false);

  const group = useMemo(() => makeGroup(N, couplesOn ? 5 : 0), [couplesOn]);
  const hat = useMemo(() => drawHat(N, seededRandom(700 + round)), [round]);
  const bad = countBad(group, hat);

  const arrows = hat.map((to, from) => {
    const red = isBad(group, hat, from);
    if (to === from) {
      // A loop just outside the person's circle.
      const [x, y] = spot(from);
      const dx = (x - CX) / R;
      const dy = (y - CY) / R;
      const lx = x + dx * (NODE + 14);
      const ly = y + dy * (NODE + 14);
      return <circle key={from} cx={lx} cy={ly} r={14} fill="none" stroke={RED} strokeWidth={3.5} />;
    }
    const [x1, y1] = spot(from);
    const [x2, y2] = spot(to);
    // Bend each arrow toward the middle so they don't all overlap.
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const qx = mx + (CX - mx) * 0.35;
    const qy = my + (CY - my) * 0.35;
    const start = shorten(x1, y1, qx, qy, NODE + 2);
    const end = shorten(x2, y2, qx, qy, NODE + 6);
    return (
      <path
        key={from}
        d={`M${start[0]} ${start[1]} Q${qx} ${qy} ${end[0]} ${end[1]}`}
        fill="none"
        stroke={red ? RED : GREEN}
        strokeWidth={red ? 3.5 : 2.5}
        opacity={red ? 1 : 0.8}
        markerEnd={red ? 'url(#santa-head-red)' : 'url(#santa-head-green)'}
      />
    );
  });

  const story =
    bad === 0
      ? 'Nobody drew a bad paper, so this draw works.'
      : `${bad} ${bad === 1 ? 'person' : 'people'} drew a bad paper, so this group would have to draw again.`;

  return (
    <div className="santa-card">
      <svg
        viewBox="0 0 490 480"
        style={{width: '100%', height: 'auto', display: 'block'}}
        role="img"
        aria-label={`A simulated party of 10 people in a ring, with an arrow from each giver to the person they buy for. ${story}`}
      >
        <defs>
          <marker id="santa-head-green" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill={GREEN} />
          </marker>
          <marker id="santa-head-red" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill={RED} />
          </marker>
        </defs>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#e6ddc9" strokeWidth={2} strokeDasharray="3 8" />
        {couplesOn &&
          [0, 2, 4, 6, 8].map(i => {
            const [x1, y1] = spot(i);
            const [x2, y2] = spot(i + 1);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#eaab00" strokeWidth={14} strokeLinecap="round" opacity={0.55} />;
          })}
        {arrows}
        {NAMES.map((name, i) => {
          const [x, y] = spot(i);
          const red = isBad(group, hat, i);
          return (
            <g key={name}>
              <circle cx={x} cy={y} r={NODE} fill={red ? '#fbeaea' : '#ffffff'} stroke={red ? RED : GREEN} strokeWidth={3} />
              <text x={x} y={y + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="#2e2d29" fontFamily="Georgia, serif">
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <p style={{margin: '6px 0 10px', fontWeight: 600, color: bad === 0 ? GREEN : '#8c1515'}}>{story}</p>
      <div style={{display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center'}}>
        <button type="button" className="santa-btn green" onClick={() => setRound(round + 1)}>
          <FaRedoAlt aria-hidden="true" /> Draw again
        </button>
        <label className="santa-check" style={{margin: 0}}>
          <input type="checkbox" checked={couplesOn} onChange={e => setCouplesOn(e.target.checked)} />
          Make them 5 couples (gold links)
        </label>
      </div>
      <p className="santa-caption">Simulated party. Green arrow: a fine draw. Red: a bad paper (yourself, or your partner).</p>
    </div>
  );
}

/** Moves the point (x, y) a distance d toward (tx, ty). */
function shorten(x: number, y: number, tx: number, ty: number, d: number): [number, number] {
  const len = Math.hypot(tx - x, ty - y) || 1;
  return [x + ((tx - x) / len) * d, y + ((ty - y) / len) * d];
}
