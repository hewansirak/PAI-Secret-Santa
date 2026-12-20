// Will your Secret Santa need a redraw? A Probability for AI final project.
import './santa.css';
import {useMemo, useState} from 'react';
import {FaFlagCheckered, FaGift, FaLock, FaPenFancy, FaProjectDiagram, FaSnowflake, FaChartBar, FaTree, FaBalanceScale} from 'react-icons/fa';
import ShortcutFair from './ShortcutFair';
import guesses from './guesses.json';
import {HatAndTree, Snowbank, Snowfall, FooterSnow} from './HeroArt';
import PlayDraw from './PlayDraw';
import Results from './Results';
import RingDiagram from './RingDiagram';
import SantaCharts, {PARTIES, TRAIN_SEED} from './SantaCharts';
import TestSet, {type TestRow} from './TestSet';
import {bestLambda, exactWorks, marginOfError, simulateParties} from './santaMath';

const TEST_SEED = 1225;

function Divider() {
  return (
    <div className="santa-divider" aria-hidden="true">
      <FaSnowflake size={20} />
    </div>
  );
}

export default function App() {
  const training = useMemo(
    () => [
      {label: 'No couples', n: 10, couples: 0, sim: simulateParties(10, 0, PARTIES, TRAIN_SEED)},
      {label: '5 couples', n: 10, couples: 5, sim: simulateParties(10, 5, PARTIES, TRAIN_SEED)},
    ],
    [],
  );
  const [testRows, setTestRows] = useState<TestRow[] | null>(null);

  function openTestSet() {
    setTestRows(
      training.map(t => {
        const lambdaHat = bestLambda(t.sim.histogram);
        const test = simulateParties(t.n, t.couples, PARTIES, TEST_SEED);
        const predicted = Math.exp(-lambdaHat);
        let gap = 0;
        for (let k = 0; k <= 5; k++) {
          let p = Math.exp(-lambdaHat);
          for (let j = 1; j <= k; j++) p *= lambdaHat / j;
          gap += Math.abs(p - (test.histogram[k] ?? 0) / PARTIES);
        }
        return {
          label: t.label,
          lambdaHat,
          predicted,
          exact: exactWorks(t.n, t.couples),
          observed: test.works,
          margin: marginOfError(test.works, PARTIES),
          predictedDraws: 1 / predicted,
          observedDraws: test.averageDraws,
          gap: gap / 6,
        };
      }),
    );
  }

  return (
    <div className="santa-page">
      <nav className="santa-nav" aria-label="Sections">
        <div className="santa-nav-inner">
          <span className="santa-brand">
            <FaTree aria-hidden="true" /> Secret Santa odds
          </span>
          <a href="#play">Play</a>
          <a href="#guesses">Guesses</a>
          <a href="#model">Model</a>
          <a href="#simulate">Simulate</a>
          <a href="#shortcuts">Shortcuts</a>
          <a href="#test">Test set</a>
          <a href="#results">Results</a>
        </div>
      </nav>

      <header className="santa-hero">
        <Snowfall />
        <div className="santa-wrap santa-hero-grid">
          <div>
            <h1>Will your Secret Santa need a redraw?</h1>
            <p className="santa-hero-lead">
              Everyone puts their name in a hat and draws one. But what if you pull out your own name? A probability
              model for the hat, tested on 10,000 simulated parties.
            </p>
            <div className="santa-questions">
              <div className="santa-qcard">
                <strong>Q1</strong>How often does someone draw themselves?
              </div>
              <div className="santa-qcard">
                <strong>Q2</strong>How many draws until it works?
              </div>
              <div className="santa-qcard">
                <strong>Q3</strong>What if couples can't draw each other?
              </div>
            </div>
            <a className="santa-btn on-red" href="#play" style={{textDecoration: 'none'}}>
              <FaGift aria-hidden="true" /> Draw names for your group
            </a>
          </div>
          <HatAndTree />
        </div>
        <Snowbank />
      </header>

      <main>
        <section id="play" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaGift aria-hidden="true" /> Play: draw names for your group
            </h2>
            <p className="santa-intro">
              Type your group in, press draw, then pass the phone around. Each person sees only who they are buying
              for.
            </p>
            <PlayDraw />
          </div>
        </section>

        <Divider />

        <section id="guesses" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaPenFancy aria-hidden="true" /> My guesses, before looking
            </h2>
            <p className="santa-intro">
              Written down on {guesses.writtenOn}, before any simulation. I was about {Math.round(100 * guesses.howSure)}%
              sure of them.
            </p>
            <div className="santa-grid3">
              <div className="santa-tag">
                <p className="santa-tag-label">Q1</p>
                <p>{guesses.q1.question}</p>
                <div className="santa-big">{Math.round(100 * guesses.q1.guess)}%</div>
                <p className="santa-help">{guesses.q1.note}</p>
              </div>
              <div className="santa-tag">
                <p className="santa-tag-label">Q2</p>
                <p>{guesses.q2.question}</p>
                <div className="santa-big">about {guesses.q2.guess} draws</div>
              </div>
              <div className="santa-tag">
                <p className="santa-tag-label">Q3</p>
                <p>{guesses.q3.question}</p>
                <div className="santa-big">{Math.round(100 * guesses.q3.guess)}%</div>
              </div>
            </div>
          </div>
        </section>

        <Divider />

        <section id="model" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaProjectDiagram aria-hidden="true" /> The model's story
            </h2>
            <div className="santa-grid2">
              <ol className="santa-steps">
                <li>
                  Everyone's name goes in a hat, and each person draws one paper. Every way the papers can land is
                  equally likely.
                </li>
                <li>
                  A paper is <strong>bad</strong> for you if it has your own name, or your partner's name when couples
                  are not allowed.
                </li>
                <li>
                  Let <strong>X</strong> be the number of people holding a bad paper. Our model:{' '}
                  <span className="santa-formula">X ~ Poisson(λ)</span>. Many people, each with a small chance of a
                  bad paper: that is the kind of count Poisson describes.
                </li>
                <li>
                  A draw works when X = 0, so{' '}
                  <span className="santa-formula">
                    P(works) = e<sup>−λ</sup>
                  </span>
                  . With no couples we reason λ = 1, so about 37%.
                </li>
                <li>
                  Each draw works or doesn't, like a Bernoulli trial with chance p. If 1 draw in 3 works, a group
                  needs about 3 draws: on average <span className="santa-formula">1 / p</span> draws.
                </li>
              </ol>
              <RingDiagram />
            </div>
          </div>
        </section>

        <Divider />

        <section id="simulate" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaChartBar aria-hidden="true" /> Simulate 10,000 parties
            </h2>
            <p className="santa-intro">
              Pick a group, and the computer throws 10,000 simulated parties. It finds the λ with the best score
              and compares the model with the simulation and with the exact count.
            </p>
            <p className="santa-help" style={{margin: '-12px 0 20px'}}>
              Data: every party on this page is simulated in your browser with fixed random seeds. No real data was
              collected.
            </p>
            <SantaCharts />
          </div>
        </section>

        <Divider />

        <section id="shortcuts" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaBalanceScale aria-hidden="true" /> Is your group's shortcut fair?
            </h2>
            <p className="santa-intro">
              Redrawing everything gets tiring, so many groups take a shortcut. Pick one below and see what it does
              to the odds. Every draw here is simulated.
            </p>
            <ShortcutFair />
          </div>
        </section>

        <Divider />

        <section id="test" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaLock aria-hidden="true" /> The locked test set
            </h2>
            <TestSet rows={testRows} onOpen={openTestSet} />
          </div>
        </section>

        <Divider />

        <section id="results" className="santa-section">
          <div className="santa-wrap">
            <h2>
              <FaFlagCheckered aria-hidden="true" /> Results
            </h2>
            <p className="santa-intro">
              My guesses next to the exact answers. The answers come from counting every arrangement of the hat, and
              the locked test set checks them.
            </p>
            <Results rows={testRows} />
          </div>
        </section>
      </main>

      <footer className="santa-footer">
        <FooterSnow />
        <div className="santa-wrap">
          <p style={{margin: 0}}>
            Made for{' '}
            <a href="https://pai.stanford.edu" rel="noreferrer">
              Probability for AI
            </a>
            , Stanford, December 2026. Merry Christmas.
          </p>
        </div>
      </footer>
    </div>
  );
}
