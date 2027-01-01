import { useState } from 'react';
import { date, money } from '../utils/format.js';
import { ALERT_INFO } from '../utils/alerts.js';
import { tableRows, searchAndSort, revisionChanges } from '../utils/table.js';

const describe = {
  Incorporation: (r) => `Company incorporated with ${r.directors.join(' and ')} as directors`,
  'Share allotment': (r) => `${r.shares.toLocaleString('en-IN')} shares allotted, raising ${money(r.raised_inr)}`,
  'Loan registered': (r) => `Loan of ${money(r.amount_inr)} from ${r.lender} registered`,
  'Loan repaid': (r) => `Loan of ${money(r.amount_inr)} from ${r.lender} repaid`,
  'Director joined': (r) => `${r.name} joined as director`,
  'Director left': (r) => `${r.name} left as director`,
};
const flagsFor = (issues, id) => issues.filter((i) => i.ids.includes(id));

export function Timeline({ records, issues }) {
  const [all, setAll] = useState(false);
  const text = (r) => (describe[r.form] ? describe[r.form](r) : `${r.form} for FY ${r.financial_year} filed`);
  const events = records.filter((r) => all || describe[r.form]).sort((a, b) => a.filed.localeCompare(b.filed));
  return (
    <section id="timeline">
      <h2>Company history</h2>
      <p className="muted">Oldest first, by the date each item was filed (not necessarily when it happened).</p>
      <label><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Include accounts and annual returns</label>
      <ol className="timeline">{events.map((r) => (
        <li key={r.id}>
          <time>{date(r.filed)}</time>
          <div>{text(r)} <small>{r.id}</small>
            {flagsFor(issues, r.id).map((i) => <p key={i.code} className="flag">{i.message}</p>)}</div>
        </li>))}
      </ol>
    </section>
  );
}

export function Alerts({ issues }) {
  const rank = { High: 0, Medium: 1, Low: 2 };
  const info = (i) => ALERT_INFO[i.code] ?? ['High', 'Review this filing manually.'];
  return (
    <section id="alerts">
      <h2>Data quality alerts</h2>
      {issues.length === 0 && <p>No issues found by the current checks.</p>}
      <ul className="alerts">{[...issues].sort((a, b) => rank[info(a)[0]] - rank[info(b)[0]]).map((i, n) => (
        <li key={n} className={info(i)[0]}>
          <b>{info(i)[0]}</b>
          <div>
            <strong>{i.message}</strong>
            <p>Filing IDs: {i.ids.join(', ') || 'none, no such filing is in the file'}</p>
            <p>How it was handled: {info(i)[1]}</p>
          </div>
        </li>))}
      </ul>
    </section>
  );
}

const SHOWN = ['id', 'form', 'filed', 'financial_year', 'unit', 'revenue', 'profit'];

// Values exactly as written in the file.
function cell({ original: o, marks }, key) {
  if (key === 'marks') return marks || '—';
  if (key === 'details') {
    const rest = Object.entries(o).filter(([k]) => !SHOWN.includes(k));
    return rest.map(([k, v]) => `${k.replaceAll('_', ' ')}: ${Array.isArray(v) ? v.join(', ') : v}`).join('; ') || '—';
  }
  const value = o[key === 'year' ? 'financial_year' : key];
  if (value == null) return '—';
  return key === 'revenue' || key === 'profit' ? `${value} ${o.unit}` : String(value);
}

const COLUMNS = [['id', 'Filing ID'], ['form', 'Form'], ['filed', 'Filed'], ['year', 'Year'],
  ['revenue', 'Revenue as filed'], ['profit', 'Profit as filed'], ['details', 'Other values as filed'], ['marks', 'Marks']];

export function Filings({ filings, issues }) {
  const [form, setForm] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: 'filed', dir: 1 });
  const all = tableRows(filings, issues);
  const forms = ['All', ...new Set(all.map((r) => r.form))];
  const rows = searchAndSort(all.filter((r) => form === 'All' || r.form === form), query, sort);
  const toggle = (key) => setSort({ key, dir: sort.key === key ? -sort.dir : 1 });
  return (
    <section id="filings">
      <h2>Filing history</h2>
      <div className="controls">
        <label>Search <input type="search" value={query} placeholder="ID, form, year, name" onChange={(e) => setQuery(e.target.value)} /></label>
        <label>Form type <select value={form} onChange={(e) => setForm(e.target.value)}>{forms.map((f) => <option key={f}>{f}</option>)}</select></label>
      </div>
      <div className="controls phone-sort">
        <label>Sort by <select value={sort.key} onChange={(e) => setSort({ key: e.target.value, dir: 1 })}>
          {COLUMNS.filter(([k]) => k !== 'details').map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <button onClick={() => toggle(sort.key)}>{sort.dir === 1 ? 'Ascending' : 'Descending'}</button>
      </div>
      <p className="muted">{rows.length} of {all.length} original records. Duplicates and replaced versions are kept. Sort with the column headings, or the Sort by list on a phone.</p>
      <div className="scroll">
        <table className="stack">
          <thead><tr>{COLUMNS.map(([key, label]) => (
            <th key={key} aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
              {key === 'details' ? label : <button className="sort" onClick={() => toggle(key)}>{label}{sort.key === key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}</button>}
            </th>))}
          </tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.row} className={r.marks ? 'marked' : ''}>
              {COLUMNS.map(([key, label]) => <td key={key} data-label={label}>{cell(r, key)}</td>)}
            </tr>))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p>No filings match. Clear the search or choose All.</p>}
      {revisionChanges(filings, issues).map((c) => (
        <div key={c.oldId}>
          <h3>What changed in revised accounts, FY {c.year}: {c.oldId} to {c.usedId}</h3>
          <ul>{c.changes.map((x) => <li key={x.field}>{x.field}: {x.before} → {x.after}</li>)}</ul>
        </div>))}
    </section>
  );
}
