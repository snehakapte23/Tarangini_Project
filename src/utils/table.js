import { normaliseDate, toRupees } from '../domain/normalise.js';
import { UNIT_TO_RUPEES } from '../domain/constants.js';

// One row per ORIGINAL record, with marks for duplicates and revisions.
export function tableRows(filings, issues) {
  const records = filings.filter(Boolean);
  const idsFor = (code) => issues.filter((i) => i.code === code);
  const duplicates = new Set(idsFor('DUPLICATE').flatMap((i) => i.ids));
  const seen = {};
  return records.map((r, row) => {
    seen[r.id] = (seen[r.id] ?? 0) + 1;
    const marks = [];
    if (duplicates.has(r.id)) marks.push(seen[r.id] === 1 ? 'Duplicate: counted copy' : 'Duplicate: extra copy, not counted');
    for (const { ids } of idsFor('REVISED_ACCOUNTS')) {
      if (ids[0] === r.id) marks.push('Revised statement: used');
      else if (ids.includes(r.id)) marks.push(`Replaced by ${ids[0]}`);
    }
    if (idsFor('SUSPECT_VALUE').some((i) => i.ids.includes(r.id))) marks.push('Suspect value');
    if (idsFor('ODD_FILING_DATE').some((i) => i.ids.includes(r.id))) marks.push('Date may be wrong');
    if (idsFor('LATE_ACCOUNTS').some((i) => i.ids.includes(r.id))) marks.push('Filed later than usual');
    if (idsFor('ID_CONFLICT').some((i) => i.ids.includes(r.id))) marks.push('Conflicting ID');
    const amount = (v) => (Object.hasOwn(UNIT_TO_RUPEES, r.unit) && Number.isFinite(v) ? toRupees(v, r.unit) : null);
    return {
      row, id: r.id ?? '', form: r.form ?? 'Unknown', filed: r.filed ?? '', isoDate: normaliseDate(r.filed),
      year: r.financial_year ?? '', revenue: amount(r.revenue), profit: amount(r.profit), marks: marks.join('; '),
      original: r,
      text: Object.values(r).flat().join(' '),
    };
  });
}

// Empty values always go last.
export function searchAndSort(rows, query, { key, dir }) {
  const needle = query.trim().toLowerCase();
  const value = (r) => (key === 'filed' ? r.isoDate : r[key]);
  const empty = (v) => v === null || v === undefined || v === '';
  return rows
    .filter((r) => `${r.text} ${r.isoDate} ${r.marks}`.toLowerCase().includes(needle))
    .sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      if (empty(x) || empty(y)) return empty(x) - empty(y);
      return dir * (typeof x === 'number' ? x - y : String(x).localeCompare(String(y)));
    });
}

// Compares the accounts that are used with each version they replace.
export function revisionChanges(filings, issues) {
  const find = (id) => filings.find((r) => r?.id === id);
  return issues.filter((i) => i.code === 'REVISED_ACCOUNTS').flatMap(({ ids: [usedId, ...oldIds] }) =>
    oldIds.map((oldId) => {
      const [before, after] = [find(oldId), find(usedId)];
      const changes = ['filed', 'unit', 'revenue', 'profit', 'note']
        .filter((field) => before[field] !== after[field])
        .map((field) => ({ field, before: before[field] ?? 'none', after: after[field] ?? 'none' }));
      return { oldId, usedId, year: after.financial_year, changes };
    }));
}
