// The Simulate section: run 10,000 SIMULATED parties for any group, fit λ by
// score, and compare the simulation with the Poisson model and the exact count.
import {useMemo, useState} from 'react';
import {FaPlay} from 'react-icons/fa';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  bestLambda,
  exactWorks,
  marginOfError,
  poissonChance,
  poissonScore,
  reasonedLambda,
  simulateParties,
} from './santaMath';

export const PARTIES = 10000;
export const TRAIN_SEED = 2026;

const RED = '#8c1515';
const GREEN = '#175e54';
const GOLD = '#b07d00';
const INK = '#2e2d29';
const TICK = {fontSize: 16, fill: INK};
const TIP = {fontSize: 16, borderRadius: 10, border: '1px solid #e6ddc9'};

function pct(x: number, digits = 1): string {
  return `${(100 * x).toFixed(digits)}%`;
}

/** P(works) for each group size, exact and simulated, with and without couples. */
function sizeCurve() {
  const rows = [];
  for (let n = 3; n <= 30; n++) {
    const c = Math.floor(n / 2);
    const simNo = simulateParties(n, 0, 2000, 9000 + n);
    const simAll = simulateParties(n, c, 2000, 9100 + n);
    rows.push({
      n,
      exactNo: 100 * exactWorks(n, 0),
      exactAll: 100 * exactWorks(n, c),
      simNo: 100 * simNo.works,
      simAll: 100 * simAll.works,
    });
  }
  return rows;
}

export default function SantaCharts() {
  const [n, setN] = useState(10);
  const [couples, setCouples] = useState(0);
  const [run, setRun] = useState(0);
  const seed = TRAIN_SEED + run;

  const sim = useMemo(() => simulateParties(n, couples, PARTIES, seed), [n, couples, seed]);
  const lambdaHat = bestLambda(sim.histogram);
  const exact = exactWorks(n, couples);
  const poisson = Math.exp(-lambdaHat);
  const margin = marginOfError(sim.works, PARTIES);

  const histogram = useMemo(() => {
    const maxK = Math.max(6, sim.histogram.length - 1);
    return Array.from({length: maxK + 1}, (_, k) => ({
      k: String(k),
      simulated: (100 * (sim.histogram[k] ?? 0)) / PARTIES,
      poisson: 100 * poissonChance(k, lambdaHat),
    }));
  }, [sim, lambdaHat]);

  const scores = useMemo(
    () =>
      Array.from({length: 67}, (_, i) => {
        const lambda = 0.2 + i * 0.05;
        return {lambda: Number(lambda.toFixed(2)), score: poissonScore(sim.histogram, lambda)};
      }),
    [sim],
  );
  const bestScore = poissonScore(sim.histogram, lambdaHat);

  const sizes = useMemo(sizeCurve, []);

  return (
    <>
      <div className="santa-card">
        <div className="santa-controls">
          <div>
            <label className="santa-label" htmlFor="santa-n">
              Group size: {n} people
            </label>
            <input
              id="santa-n"
              className="santa-range"
              type="range"
              min={3}
              max={30}
              step={1}
              value={n}
              onChange={e => {
                const next = Number(e.target.value);
                setN(next);
                setCouples(Math.min(couples, Math.floor(next / 2)));
              }}
            />
          </div>
          <div>
            <label className="santa-label" htmlFor="santa-c">
              Couples: {couples}
            </label>
            <input
              id="santa-c"
              className="santa-range"
              type="range"
              min={0}
              max={Math.floor(n / 2)}
              step={1}
              value={couples}
              onChange={e => setCouples(Number(e.target.value))}
            />
          </div>
          <button type="button" className="santa-btn" onClick={() => setRun(run + 1)}>
            <FaPlay aria-hidden="true" /> Run 10,000 new parties
          </button>
        </div>

        <p className="santa-help" style={{margin: 0}}>
          Run {run + 1}, random seed {seed}. All parties here are simulated.
        </p>

        <div className="santa-stats">
          <div className="santa-stat">
            <div className="santa-stat-label">Best λ (from the score)</div>
            <div className="santa-stat-value">{lambdaHat.toFixed(3)}</div>
            <div className="santa-help">Reasoned: {reasonedLambda(n, couples).toFixed(3)}</div>
          </div>
          <div className="santa-stat">
            <div className="santa-stat-label">Draw works, simulated</div>
            <div className="santa-stat-value">{pct(sim.works)}</div>
            <div className="santa-help">give or take {pct(margin)}</div>
          </div>
          <div className="santa-stat red">
            <div className="santa-stat-label">Draw works, Poisson e^(−λ)</div>
            <div className="santa-stat-value">{pct(poisson)}</div>
            <div className="santa-help">Exact count: {pct(exact)}</div>
          </div>
          <div className="santa-stat red">
            <div className="santa-stat-label">Average draws needed</div>
            <div className="santa-stat-value">{sim.possible ? sim.averageDraws.toFixed(2) : 'never'}</div>
            <div className="santa-help">{exact > 0 ? `Model 1 / p: ${(1 / exact).toFixed(2)}` : 'No draw can work'}</div>
          </div>
        </div>
      </div>

      <div className="santa-grid2" style={{marginTop: 24}}>
        <div className="santa-card">
          <h3>How many bad papers in one draw?</h3>
          <div className="santa-legend" aria-hidden="true">
            <span>
              <i className="santa-swatch" style={{background: RED}} /> Simulated parties
            </span>
            <span>
              <i className="santa-swatch" style={{background: GREEN}} /> Poisson(λ = {lambdaHat.toFixed(2)})
            </span>
          </div>
          <div className="santa-chart" role="img" aria-label={`Bar chart. Out of ${PARTIES} simulated parties, ${pct(sim.works)} had no bad papers. The Poisson model predicts ${pct(poisson)}.`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogram} margin={{top: 8, right: 8, bottom: 28, left: 8}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ddc9" />
                <XAxis dataKey="k" tick={TICK} label={{value: 'bad papers in the draw', position: 'insideBottom', offset: -16, fontSize: 16, fill: INK}} />
                <YAxis tick={TICK} unit="%" width={56} />
                <Tooltip contentStyle={TIP} formatter={(v: unknown) => `${Number(v).toFixed(1)}%`} />
                <Bar dataKey="simulated" name="Simulated" fill={RED} radius={[4, 4, 0, 0]} />
                <Bar dataKey="poisson" name="Poisson" fill={GREEN} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="santa-caption">The first pair of bars (0 bad papers) is the chance that a draw works.</p>
        </div>

        <div className="santa-card">
          <h3>Finding λ by score</h3>
          <div className="santa-legend" aria-hidden="true">
            <span>
              <i className="santa-swatch" style={{background: GREEN}} /> Score (log₁₀ likelihood)
            </span>
            <span>
              <i className="santa-swatch" style={{background: GOLD}} /> Best λ
            </span>
          </div>
          <div className="santa-chart" role="img" aria-label={`Line chart of the score for each value of lambda. The highest score is at lambda ${lambdaHat.toFixed(2)}.`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scores} margin={{top: 8, right: 16, bottom: 28, left: 16}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ddc9" />
                <XAxis dataKey="lambda" type="number" domain={[0.2, 3.5]} tick={TICK} label={{value: 'λ', position: 'insideBottom', offset: -16, fontSize: 18, fill: INK}} />
                <YAxis tick={TICK} width={80} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={TIP} formatter={(v: unknown) => Number(v).toFixed(0)} labelFormatter={(l: unknown) => `λ = ${l}`} />
                <ReferenceLine x={lambdaHat} stroke={GOLD} strokeWidth={2} strokeDasharray="6 4" />
                <Line dataKey="score" name="Score" stroke={GREEN} strokeWidth={3} dot={false} />
                <ReferenceDot x={lambdaHat} y={bestScore} r={7} fill={GOLD} stroke="#fff" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="santa-caption">
            The top of the curve is the best λ. It lands on the average number of bad papers per party.
          </p>
        </div>
      </div>

      <div className="santa-card" style={{marginTop: 24}}>
        <h3>Does the group size matter?</h3>
        <div className="santa-legend" aria-hidden="true">
          <span>
            <i className="santa-swatch" style={{background: GREEN}} /> No couples, exact
          </span>
          <span>
            <i className="santa-swatch" style={{background: RED}} /> Everyone in a couple, exact
          </span>
          <span>
            <i className="santa-swatch" style={{background: GOLD}} /> Poisson: e^(−1) and e^(−2)
          </span>
          <span>
            <i className="santa-swatch" style={{background: '#fff', border: `3px solid ${INK}`, borderRadius: '50%'}} /> Simulated, 2,000 parties each
          </span>
        </div>
        <div className="santa-chart" role="img" aria-label="Line chart of the chance that a draw works for groups of 3 to 30 people. Without couples it stays near 37 percent. With everyone in a couple it starts low and settles near 13 percent.">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={sizes} margin={{top: 8, right: 16, bottom: 28, left: 8}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6ddc9" />
              <XAxis dataKey="n" type="number" domain={[3, 30]} tick={TICK} label={{value: 'people in the group', position: 'insideBottom', offset: -16, fontSize: 16, fill: INK}} />
              <YAxis tick={TICK} unit="%" domain={[0, 50]} ticks={[0, 10, 20, 30, 40, 50]} width={56} />
              <Tooltip contentStyle={TIP} formatter={(v: unknown) => `${Number(v).toFixed(1)}%`} labelFormatter={(l: unknown) => `${l} people`} />
              <ReferenceLine y={100 * Math.exp(-1)} stroke={GOLD} strokeDasharray="6 4" strokeWidth={2} />
              <ReferenceLine y={100 * Math.exp(-2)} stroke={GOLD} strokeDasharray="6 4" strokeWidth={2} />
              <Line dataKey="exactNo" name="No couples, exact" stroke={GREEN} strokeWidth={3} dot={false} />
              <Line dataKey="exactAll" name="All couples, exact" stroke={RED} strokeWidth={3} dot={false} />
              <Scatter dataKey="simNo" name="No couples, simulated" fill="#fff" stroke={GREEN} strokeWidth={2} />
              <Scatter dataKey="simAll" name="All couples, simulated" fill="#fff" stroke={RED} strokeWidth={2} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="santa-caption">
          Without couples the chance hardly moves from 37%, whatever the size. With couples, small groups are much
          worse (3 people with 1 couple can never work), and big groups settle a little under the Poisson line.
        </p>
      </div>
    </>
  );
}
