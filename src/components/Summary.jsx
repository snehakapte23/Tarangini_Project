import { money, percent, STATUS } from '../utils/format.js';

export default function Summary({ result }) {
  const latest = result.series.filter((r) => r.revenue != null).at(-1);
  const note = (change) => (change?.percent != null ? `${percent(change.percent)} on previous year`
    : change ? change.status : 'No comparable previous year');
  const cards = latest ? [
    ['Revenue', money(latest.revenue), note(latest.revenueChange)],
    ['Profit', money(latest.profit), note(latest.profitChange)],
    ['Profit margin', latest.margin == null ? '—' : `${latest.margin.toFixed(1)}%`, `Filing ${latest.filingId}`],
    ['Data alerts', result.issues.filter((i) => i.severity !== 'info').length, 'Errors and warnings to review'],
  ] : [];
  return (
    <section id="financials">
      <h2>Financial summary{latest && `, FY ${latest.year}`}</h2>
      {!latest && <p>No usable accounts in this file.</p>}
      <div className="cards">
        {cards.map(([label, value, sub]) => <article key={label}><h3>{label}</h3><p>{value}</p><small>{sub}</small></article>)}
      </div>
      <div className="scroll">
        <table className="stack">
          <thead><tr>{['Year', 'Filing', 'Revenue', 'Change', 'Profit', 'Change', 'Margin', 'Status'].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>{result.series.map((r) => (
            <tr key={r.year}>
              <td data-label="Year">{r.year}</td><td data-label="Filing">{r.filingId ?? '—'}</td>
              <td data-label="Revenue" className="num">{r.revenue != null ? money(r.revenue) : r.status === 'suspect' ? 'Excluded, see below' : '—'}</td>
              <td data-label="Revenue change" className="num">{percent(r.revenueChange?.percent)}</td>
              <td data-label="Profit" className="num">{r.profit != null ? money(r.profit) : '—'}</td>
              <td data-label="Profit change" className="num">{r.profitChange ? `${money(r.profitChange.amount)} (${r.profitChange.percent != null ? percent(r.profitChange.percent) : r.profitChange.status})` : '—'}</td>
              <td data-label="Margin" className="num">{r.margin == null ? '—' : `${r.margin.toFixed(1)}%`}</td>
              <td data-label="Status">{STATUS[r.status]}</td>
            </tr>))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
