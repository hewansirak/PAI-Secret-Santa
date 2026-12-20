// Is your group's shortcut fair? Compares the fair redraw with two shortcuts
// real groups use. Every draw here is SIMULATED.
import {useMemo, useState} from 'react';
import {Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {allValidDraws, drawFrequencies, lastDrawerGets, type Method} from './santaMath';

const SMALL = ['Hewan', 'Nahom', 'Nati', 'Betty'];
const BIG = ['Hewan', 'Nahom', 'Nati', 'Betty', 'Abigail', 'Selam', 'Dawit', 'Liya', 'Yonas', 'Meron'];
const SMALL_RUNS = 60000;
const BIG_RUNS = 40000;

const RED = '#8c1515';
const GREEN = '#175e54';
const GOLD = '#b07d00';
const INK = '#2e2d29';
const TICK = {fontSize: 16, fill: INK};
const TIP = {fontSize: 16, borderRadius: 10, border: '1px solid #e6ddc9'};

const METHODS: {id: Method; name: string; how: string}[] = [
  {
    id: 'fair',
    name: 'Redraw everything',
    how: 'If anyone gets their own name, every paper goes back in the hat and everyone draws again. This is what the Draw button on this page does.',
  },
  {
    id: 'putBack',
    name: 'Put it back',
    how: 'People draw one at a time. If you get your own name, you put it back and draw again. If the last person is left with only their own name, everyone starts over.',
  },
  {
    id: 'swap',
    name: 'Swap it',
    how: 'Everyone draws at once. Anyone holding their own name swaps papers with someone picked at random, until nobody has their own name.',
  },
];

function pct(x: number): string {
  return `${(100 * x).toFixed(1)}%`;
}

export default function ShortcutFair() {
  const [method, setMethod] = useState<Method>('putBack');

  const smallDraws = useMemo(() => allValidDraws(4), []);
  const results = useMemo(() => {
    const out = {} as Record<Method, {small: number[]; last: number[]}>;
    for (const m of METHODS) {
      out[m.id] = {
        small: drawFrequencies(m.id, 4, SMALL_RUNS, 314),
        last: lastDrawerGets(m.id, 10, BIG_RUNS, 2512),
      };
    }
    return out;
  }, []);

  const fairSmall = 1 / smallDraws.length;
  const fairLast = 1 / 9;
  // One standard error for each bar. A bar turns red only past 3 of them, strict enough for 9 bars at once.
  const seSmall = Math.sqrt((fairSmall * (1 - fairSmall)) / SMALL_RUNS);
  const marginSmall = 2 * seSmall;
  const seLast = Math.sqrt((fairLast * (1 - fairLast)) / BIG_RUNS);

  const small = results[method].small;
  const last = results[method].last;
  const gap = small.reduce((sum, p) => sum + Math.abs(p - fairSmall), 0) / small.length;

  const smallData = smallDraws.map((d, i) => ({
    label: String(i + 1),
    chance: 100 * small[i],
    who: d.map((to, from) => `${SMALL[from]} buys for ${SMALL[to]}`).join(', '),
  }));
  const lastData = BIG.slice(0, 9).map((name, i) => ({label: name, chance: 100 * last[i]}));

  let top = 0;
  last.forEach((p, i) => {
    if (i < 9 && p > last[top]) top = i;
  });
  const biased = gap > 0.01;
  const chosen = METHODS.find(m => m.id === method)!;

  return (
    <>
      <div className="santa-card">
        <div className="santa-methods" role="radiogroup" aria-label="How the group draws">
          {METHODS.map((m, i) => (
            <button
              key={m.id}
              id={`santa-method-${m.id}`}
              type="button"
              role="radio"
              aria-checked={method === m.id}
              tabIndex={method === m.id ? 0 : -1}
              className={`santa-method${method === m.id ? ' on' : ''}`}
              onClick={() => setMethod(m.id)}
              onKeyDown={e => {
                const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
                if (step === 0) return;
                e.preventDefault();
                const next = METHODS[(i + step + METHODS.length) % METHODS.length].id;
                setMethod(next);
                document.getElementById(`santa-method-${next}`)?.focus();
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
        <p style={{margin: '14px 0 0'}}>{chosen.how}</p>

        <div className="santa-stats">
          <div className={`santa-stat${biased ? ' red' : ''}`}>
            <div className="santa-stat-label">Average gap from fair (4 people)</div>
            <div className="santa-stat-value">{(100 * gap).toFixed(1)} points</div>
            <div className="santa-help">Chance alone: under {(100 * marginSmall).toFixed(1)}</div>
          </div>
          <div className={`santa-stat${last[top] - fairLast > 3 * seLast ? ' red' : ''}`}>
            <div className="santa-stat-label">Meron draws last, and buys for {BIG[top]}</div>
            <div className="santa-stat-value">{pct(last[top])}</div>
            <div className="santa-help">Fair: {pct(fairLast)} for each person</div>
          </div>
          <div className="santa-stat">
            <div className="santa-stat-label">Verdict</div>
            <div className="santa-stat-value" style={{color: biased ? RED : GREEN}}>
              {biased ? 'Not fair' : 'Fair'}
            </div>
            <div className="santa-help">{biased ? 'Some draws come out more often' : 'Every valid draw is equally likely'}</div>
          </div>
        </div>
      </div>

      <div className="santa-grid2" style={{marginTop: 24}}>
        <div className="santa-card">
          <h3>Hewan, Nahom, Nati and Betty</h3>
          <p className="santa-help" style={{margin: '0 0 6px'}}>
            4 people have 9 possible valid draws. A fair method gives each one the same chance, the gold line.
            Hover a bar to see who buys for whom.
          </p>
          <div
            className="santa-chart"
            role="img"
            aria-label={`Bar chart of the 9 possible draws for 4 people with the ${chosen.name} method. The fair chance is 11.1 percent each. Here the chances run from ${pct(Math.min(...small))} to ${pct(Math.max(...small))}.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={smallData} margin={{top: 8, right: 8, bottom: 28, left: 8}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ddc9" />
                <XAxis dataKey="label" tick={TICK} label={{value: 'the 9 possible draws', position: 'insideBottom', offset: -16, fontSize: 16, fill: INK}} />
                <YAxis tick={TICK} unit="%" domain={[0, 22]} ticks={[0, 5, 10, 15, 20]} width={56} />
                <Tooltip
                  contentStyle={TIP}
                  formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`, 'Chance']}
                  labelFormatter={(_l: unknown, payload: readonly {payload?: {who?: string}}[]) => payload?.[0]?.payload?.who ?? ''}
                />
                <ReferenceLine y={100 * fairSmall} stroke={GOLD} strokeWidth={2} strokeDasharray="6 4" />
                <Bar dataKey="chance" radius={[4, 4, 0, 0]}>
                  {smallData.map((d, i) => (
                    <Cell key={i} fill={Math.abs(d.chance / 100 - fairSmall) > 3 * seSmall ? RED : GREEN} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="santa-caption">Red bars are more than 3 standard errors from fair, too far for chance alone. {SMALL_RUNS.toLocaleString()} simulated draws.</p>
        </div>

        <div className="santa-card">
          <h3>Who does the last person get?</h3>
          <p className="santa-help" style={{margin: '0 0 6px'}}>
            10 people draw in this order, and Meron draws last. Fair: Meron is equally likely to buy for any of the
            other 9.
          </p>
          <div
            className="santa-chart"
            role="img"
            aria-label={`Bar chart of who Meron, the last to draw, buys for with the ${chosen.name} method. The most likely is ${BIG[top]} at ${pct(last[top])}, where fair is 11.1 percent.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lastData} margin={{top: 8, right: 8, bottom: 28, left: 8}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ddc9" />
                <XAxis dataKey="label" tick={{...TICK, fontSize: 16}} interval={0} angle={-35} textAnchor="end" height={64} />
                <YAxis tick={TICK} unit="%" domain={[0, 22]} ticks={[0, 5, 10, 15, 20]} width={56} />
                <Tooltip contentStyle={TIP} formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`, 'Meron buys for them']} />
                <ReferenceLine y={100 * fairLast} stroke={GOLD} strokeWidth={2} strokeDasharray="6 4" />
                <Bar dataKey="chance" radius={[4, 4, 0, 0]}>
                  {lastData.map((d, i) => (
                    <Cell key={i} fill={Math.abs(d.chance / 100 - fairLast) > 3 * seLast ? RED : GREEN} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="santa-caption">Names in drawing order. {BIG_RUNS.toLocaleString()} simulated draws.</p>
        </div>
      </div>

      <div className="santa-card" style={{marginTop: 24}}>
        <h3>What this means</h3>
        <p style={{margin: 0}}>
          With <strong>Put it back</strong>, if Yonas's own name is still in the hat when it's his turn, he can't
          take it, so it is often the paper left over for Meron. That is why Meron buys for Yonas about 1.6 times
          as often as is fair. With <strong>Swap it</strong>, the bias is quieter: draws where two people buy for each other come out less
          often than they should. Only <strong>Redraw everything</strong> gives every valid draw the same chance.
        </p>
      </div>
    </>
  );
}
