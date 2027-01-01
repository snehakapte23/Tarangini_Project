import { money } from '../utils/format.js';

// Reported and possible values side by side. children holds the toggle.
export default function Suspects({ suspects, children }) {
  if (suspects.length === 0) return null;
  return (
    <section id="suspect">
      <h2>Suspicious values</h2>
      {suspects.map((s) => (
        <div key={s.id}>
          <p>Filing <strong>{s.id}</strong> (FY {s.year}) is far out of line with the years around it.</p>
          <div className="compare">
            <article>
              <h3>Original reported values</h3>
              <p>Revenue {money(s.reportedRevenue)}<br />Profit {money(s.reportedProfit)}</p>
              <small>As filed: {s.filedRevenue} and {s.filedProfit} {s.unit}</small>
            </article>
            {s.suggestedFactor && (
              <article className="assumed">
                <h3>Possible corrected values (assumption only)</h3>
                <p>Revenue {money(s.possibleRevenue)}<br />Profit {money(s.possibleProfit)}</p>
                <small>Assumes the unit label is wrong by a factor of 100. This is not filed or verified data.</small>
              </article>
            )}
          </div>
        </div>
      ))}
      {children}
    </section>
  );
}
