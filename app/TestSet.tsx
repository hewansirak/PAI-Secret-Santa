// The locked test set: 10,000 SIMULATED parties that the model never saw.
// It opens once, and can't be closed or rerolled.
import Swal from 'sweetalert2';
import {FaCheckCircle, FaExclamationCircle, FaLock, FaLockOpen} from 'react-icons/fa';

export interface TestRow {
  label: string;
  lambdaHat: number;
  predicted: number;
  exact: number;
  observed: number;
  margin: number;
  predictedDraws: number;
  observedDraws: number;
  gap: number;
}

function pct(x: number): string {
  return `${(100 * x).toFixed(1)}%`;
}

export default function TestSet({rows, onOpen}: {rows: TestRow[] | null; onOpen: () => void}) {
  function ask() {
    Swal.fire({
      title: 'Open the locked test set?',
      text: 'You can only do this once. The model is already fitted, so nothing can change after you look.',
      showCancelButton: true,
      confirmButtonText: 'Open it',
      cancelButtonText: 'Not yet',
      confirmButtonColor: '#8c1515',
      cancelButtonColor: '#53565a',
    }).then(result => {
      if (result.isConfirmed) onOpen();
    });
  }

  if (!rows) {
    return (
      <div className="santa-lock">
        <div className="santa-lock-inner">
          <FaLock aria-hidden="true" size={36} color="#eaab00" />
          <h3 style={{margin: '8px 0'}}>Locked test set</h3>
          <p style={{margin: '0 0 14px', maxWidth: 30 + 'em'}}>
            10,000 new simulated parties (seed 1225, for Christmas Day), wrapped up until the model is finished.
          </p>
          <button type="button" className="santa-btn on-red" onClick={ask}>
            <FaLockOpen aria-hidden="true" /> Open the locked test set
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="santa-card">
      <h3 style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <FaLockOpen aria-hidden="true" /> The test set is open
      </h3>
      <p>
        λ was fitted on the training parties (seed 2026). Here it predicts 10,000 parties it never saw (seed 1225).
      </p>
      <div className="santa-table-wrap">
        <table className="santa-table">
          <caption className="santa-help" style={{textAlign: 'left', captionSide: 'bottom', paddingTop: 8}}>
            Margin is 2 standard errors of the observed fraction. The average gap compares Poisson's chance with the
            observed fraction for 0 to 5 bad papers.
          </caption>
          <thead>
            <tr>
              <th scope="col">10 people</th>
              <th scope="col">λ fitted</th>
              <th scope="col">Works: Poisson</th>
              <th scope="col">Works: exact</th>
              <th scope="col">Works: test set</th>
              <th scope="col">Draws: model / test</th>
              <th scope="col">Average gap</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => {
              const poissonOk = Math.abs(r.observed - r.predicted) <= r.margin;
              const exactOk = Math.abs(r.observed - r.exact) <= r.margin;
              return (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>{r.lambdaHat.toFixed(3)}</td>
                  <td>
                    {pct(r.predicted)}{' '}
                    {poissonOk ? (
                      <FaCheckCircle color="#175e54" aria-label="within the margin" />
                    ) : (
                      <FaExclamationCircle color="#8c1515" aria-label="outside the margin" />
                    )}
                  </td>
                  <td>
                    {pct(r.exact)}{' '}
                    {exactOk ? (
                      <FaCheckCircle color="#175e54" aria-label="within the margin" />
                    ) : (
                      <FaExclamationCircle color="#8c1515" aria-label="outside the margin" />
                    )}
                  </td>
                  <td>
                    {pct(r.observed)} <span className="santa-help">± {pct(r.margin)}</span>
                  </td>
                  <td>
                    {r.predictedDraws.toFixed(2)} / {r.observedDraws.toFixed(2)}
                  </td>
                  <td>{(100 * r.gap).toFixed(2)} points</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
