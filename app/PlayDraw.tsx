// A real Secret Santa draw for your own group, with a pass-the-phone reveal.
import {useState} from 'react';
import {FaCheckCircle, FaEye, FaEyeSlash, FaGift, FaRedoAlt, FaTimesCircle} from 'react-icons/fa';
import {drawForReal, exactWorks, fairRandom, parseNames, type Person} from './santaMath';

const EXAMPLE = 'Hewan\nNahom\nNati\nBetty\nAbigail\nSelam & Dawit';

interface Done {
  people: Person[];
  hat: number[];
  tries: number[];
  banCouples: boolean;
}

export default function PlayDraw() {
  const [text, setText] = useState(EXAMPLE);
  const [banCouples, setBanCouples] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [turn, setTurn] = useState(0);
  const [shown, setShown] = useState(false);

  function draw() {
    const parsed = parseNames(text);
    if (parsed.error) {
      setError(parsed.error);
      setDone(null);
      return;
    }
    const result = drawForReal(parsed.people, banCouples, fairRandom());
    if (!result.hat) {
      setError('No draw can work for this group: there are not enough people who are allowed to buy for each other. Add more people, or let couples draw each other.');
      setDone(null);
      return;
    }
    setError(null);
    setDone({people: parsed.people, hat: result.hat, tries: result.tries, banCouples});
    setTurn(0);
    setShown(false);
  }

  function reset() {
    setDone(null);
    setTurn(0);
    setShown(false);
  }

  const couples = done && done.banCouples ? done.people.filter(p => p.partner >= 0).length / 2 : 0;
  const expectedDraws = done ? 1 / exactWorks(done.people.length, couples) : 0;
  const triesToShow = done ? done.tries.slice(-12) : [];
  const hiddenTries = done ? done.tries.length - triesToShow.length : 0;

  return (
    <div className="santa-grid2">
      <div className="santa-card">
        <div className="santa-field">
          <label htmlFor="santa-names">Who is in your group?</label>
          <p className="santa-help" id="santa-names-help" style={{margin: '0 0 8px'}}>
            One person per line. Put a couple on one line, like <strong>Selam &amp; Dawit</strong>.
          </p>
          <textarea
            id="santa-names"
            className="santa-textarea"
            aria-describedby="santa-names-help"
            value={text}
            onChange={e => {
              setText(e.target.value);
              setError(null);
            }}
          />
        </div>
        <label className="santa-check">
          <input type="checkbox" checked={banCouples} onChange={e => setBanCouples(e.target.checked)} />
          Couples can't draw each other
        </label>
        <button type="button" className="santa-btn" onClick={draw}>
          <FaGift aria-hidden="true" /> Draw names
        </button>
        {error && (
          <p className="santa-error" role="alert">
            {error}
          </p>
        )}
        <p className="santa-help" style={{marginTop: 14}}>
          Every try shuffles the whole hat again, the fair way. Nobody sees who drew whom until it's their turn
          below.
        </p>
      </div>

      <div className="santa-card" aria-live="polite">
        {!done && (
          <>
            <h3>The hat is ready</h3>
            <p>
              Press <strong>Draw names</strong>. If anyone pulls out their own name (or their partner's), the whole
              group puts the papers back and draws again, just like at a real party.
            </p>
            <p className="santa-help">The draws here use your browser's random numbers, so they are different every time.</p>
          </>
        )}

        {done && (
          <>
            <h3>
              It took {done.tries.length} {done.tries.length === 1 ? 'draw' : 'draws'}
            </h3>
            <ul className="santa-tries" aria-label="Every try at drawing names">
              {hiddenTries > 0 && <li className="santa-help">{hiddenTries} earlier tries not shown</li>}
              {triesToShow.map((bad, i) => {
                const n = hiddenTries + i + 1;
                return bad === 0 ? (
                  <li key={n} className="santa-good">
                    <FaCheckCircle aria-hidden="true" /> Try {n}: it works, nobody has a bad paper
                  </li>
                ) : (
                  <li key={n} className="santa-bad">
                    <FaTimesCircle aria-hidden="true" /> Try {n}: {bad} {bad === 1 ? 'person' : 'people'} drew a bad
                    paper, so everyone draws again
                  </li>
                );
              })}
            </ul>
            <p className="santa-help">
              Our model says a group like yours ({done.people.length} people
              {couples > 0 ? `, ${couples} ${couples === 1 ? 'couple' : 'couples'}` : ''}) needs{' '}
              <strong>{expectedDraws.toFixed(1)}</strong> draws on average.
            </p>

            <div className="santa-progress" role="progressbar" aria-label="People who have seen their person" aria-valuemin={0} aria-valuemax={done.people.length} aria-valuenow={turn}>
              <div style={{width: `${(100 * turn) / done.people.length}%`}} />
            </div>

            {turn < done.people.length ? (
              <div className="santa-reveal">
                {!shown ? (
                  <>
                    <p style={{margin: 0}}>Pass the phone to</p>
                    <p className="santa-reveal-name">{done.people[turn].name}</p>
                    <button type="button" className="santa-btn on-red" onClick={() => setShown(true)}>
                      <FaEye aria-hidden="true" /> Show my person
                    </button>
                  </>
                ) : (
                  <>
                    <p style={{margin: 0}}>{done.people[turn].name}, you are buying a gift for</p>
                    <p className="santa-reveal-name">{done.people[done.hat[turn]].name}</p>
                    <button
                      type="button"
                      className="santa-btn on-red"
                      onClick={() => {
                        setShown(false);
                        setTurn(turn + 1);
                      }}
                    >
                      <FaEyeSlash aria-hidden="true" /> Hide and pass it on
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="santa-reveal">
                <h3>Everyone has their person</h3>
                <p>Merry Christmas, and happy shopping.</p>
                <button type="button" className="santa-btn on-red" onClick={reset}>
                  <FaRedoAlt aria-hidden="true" /> Start a new draw
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
