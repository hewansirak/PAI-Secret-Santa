// My guesses next to the answers, how sure we are, and what didn't work.
import {FaArrowRight, FaExclamationTriangle} from 'react-icons/fa';
import guesses from './guesses.json';
import {exactWorks} from './santaMath';
import type {TestRow} from './TestSet';

function pct(x: number): string {
  return `${(100 * x).toFixed(1)}%`;
}

export default function Results({rows}: {rows: TestRow[] | null}) {
  const pNo = exactWorks(10, 0);
  const pCouples = exactWorks(10, 5);
  const testNo = rows ? rows[0] : null;
  const testCouples = rows ? rows[1] : null;

  const cards = [
    {
      label: 'Q1: someone draws themselves (10 people)',
      guess: pct(guesses.q1.guess),
      answer: pct(1 - pNo),
      test: testNo ? pct(1 - testNo.observed) : null,
      verdict: 'Close, but this one was not a blind guess: I had heard "about 63%" before I wrote it down.',
    },
    {
      label: 'Q2: draws until it works (10 people)',
      guess: `${guesses.q2.guess} draws`,
      answer: `${(1 / pNo).toFixed(2)} draws`,
      test: testNo ? `${testNo.observedDraws.toFixed(2)} draws` : null,
      verdict: 'Too low. A draw works only about 1 time in 3, so most groups need a second or third try.',
    },
    {
      label: 'Q3: one draw works with 5 couples',
      guess: pct(guesses.q3.guess),
      answer: pct(pCouples),
      test: testCouples ? pct(testCouples.observed) : null,
      verdict: 'Much too high. Two bad papers each makes a working draw about 1 in 8, not 1 in 3.',
    },
  ];

  return (
    <>
      <div className="santa-grid3">
        {cards.map(c => (
          <div className="santa-tag" key={c.label}>
            <p className="santa-tag-label">{c.label}</p>
            <div className="santa-verdict">
              <span>
                <span className="santa-help">My guess</span>
                <br />
                <span className="santa-big" style={{fontSize: 30}}>
                  {c.guess}
                </span>
              </span>
              <FaArrowRight className="santa-arrow" aria-hidden="true" />
              <span>
                <span className="santa-help">Answer</span>
                <br />
                <span className="santa-big green" style={{fontSize: 30}}>
                  {c.answer}
                </span>
              </span>
            </div>
            <p className="santa-help" style={{margin: '0 0 8px'}}>
              {c.test ? `Locked test set: ${c.test}` : 'Open the locked test set to see the test value.'}
            </p>
            <p style={{margin: 0}}>{c.verdict}</p>
          </div>
        ))}
      </div>

      <div className="santa-grid2" style={{marginTop: 24}}>
        <div className="santa-card">
          <h3>How sure are we?</h3>
          <p>
            Each chance from 10,000 simulated parties is good to about <strong>±1 percentage point</strong> (two
            standard errors, √(p(1−p)/n)). The exact counts agree with the simulation inside that margin, so we are
            confident about the answers <em>for the model's story</em>.
          </p>
          <p>
            The Poisson model is a shortcut. It is spot on without couples (36.8%), but with 5 couples it says about
            13.5% to 13.8% while the true chance is 12.1%, which is outside the margin. It also says 7.2 draws, when
            groups really need about 8. So the Poisson story is a good guide, not the
            last word.
          </p>
          <p style={{margin: 0}}>
            About my own guesses: I was {Math.round(100 * guesses.howSure)}% sure, but neither blind guess was close.
            I was <strong>overconfident</strong>, and in the same direction both times: I thought the hat would
            work more often than it does.
          </p>
        </div>

        <div className="santa-card" id="limits">
          <h3>What didn't work, and the limits</h3>
          <ul className="santa-limits">
            <li>
              <FaExclamationTriangle aria-hidden="true" />
              <span>
                Poisson assumes the bad papers are independent. They aren't quite: if Selam draws Dawit, Dawit can't
                also be drawn by anyone else. That is why it misses for couples and for tiny groups (3 people: 33.3%
                exact, 36.8% Poisson).
              </span>
            </li>
            <li>
              <FaExclamationTriangle aria-hidden="true" />
              <span>
                Every party here is simulated, and the model assumes the group redraws everything. Many real groups
                use a shortcut instead, and the shortcuts section shows those aren't fair: with "put it back", the last
                person to draw gets the one before them about 1.6 times as often as they should.
              </span>
            </li>
            <li>
              <FaExclamationTriangle aria-hidden="true" />
              <span>
                No real-world data. A next step is to ask real Secret Santa groups how many redraws they needed.
              </span>
            </li>
            <li>
              <FaExclamationTriangle aria-hidden="true" />
              <span>
                Real groups have more rules, like "not the same person as last year". The model only knows about
                yourself and your partner.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
