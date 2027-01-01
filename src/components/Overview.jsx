import { companyProfile } from '../domain/profile.js';
import { date, STATUS, DISCLAIMER } from '../utils/format.js';

export default function Overview({ result }) {
  const { incorporation, directors, latestReturn } = companyProfile(result.records);
  const facts = [
    ['Incorporated', incorporation ? date(incorporation.filed) : 'Not in file'],
    ['Capital at incorporation', incorporation ? `₹${incorporation.capital_inr.toLocaleString('en-IN')}` : 'Not in file'],
    ['Directors per filings', directors.join(', ') || 'Not in file'],
    ['Shareholders', latestReturn ? `${latestReturn.shareholders} (FY ${latestReturn.financial_year})` : 'Not in file'],
  ];
  return (
    <section id="overview">
      <h1>{result.company}</h1>
      <p className="disclaimer" role="note">{DISCLAIMER}</p>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <h3>Accounts coverage by financial year</h3>
      <ol className="coverage">
        {result.series.map((r) => (
          <li key={r.year} className={r.status}><b>{r.year}</b><span>{STATUS[r.status]}</span></li>
        ))}
      </ol>
    </section>
  );
}
