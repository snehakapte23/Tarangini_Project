import { SUSPECT_RATIO, fyLabel, fyStart, makeIssue } from './constants.js';

// Indian financial year runs April to March.
const fyStartOfDate = (iso) => Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 4 ? 1 : 0);

// Every year from incorporation to the latest year seen in any filing.
export function expectedYears(records) {
  const starts = records.filter((r) => r.financial_year).map((r) => fyStart(r.financial_year));
  if (starts.length === 0) return [];
  const incorporation = records.find((r) => r.form === 'Incorporation');
  const first = incorporation ? fyStartOfDate(incorporation.filed) : Math.min(...starts);
  const last = Math.max(...starts);
  return Array.from({ length: last - first + 1 }, (_, i) => fyLabel(first + i));
}

export function findMissingYears(records) {
  const years = expectedYears(records);
  return ['Accounts', 'Annual return'].flatMap((form) => {
    const found = new Set(records.filter((r) => r.form === form).map((r) => r.financial_year));
    return years
      .filter((year) => !found.has(year))
      .map((year) => makeIssue('warning', 'MISSING_YEAR', `${form} missing for FY ${year}`));
  });
}

// Compares each year with the years on both sides. First and last cannot be judged.
export function findSuspectValues(accounts) {
  const sorted = [...accounts].sort((a, b) => a.financial_year.localeCompare(b.financial_year));
  const suspects = [];
  for (let i = 1; i < sorted.length - 1; i++) {
    const [prev, current, next] = [sorted[i - 1], sorted[i], sorted[i + 1]].map((r) => r.revenueInr);
    if (current <= 0 || prev <= 0 || next <= 0) continue;
    const tooSmall = Math.min(prev, next) / current >= SUSPECT_RATIO;
    const tooBig = current / Math.max(prev, next) >= SUSPECT_RATIO;
    if (!tooSmall && !tooBig) continue;

    // Would a factor of 100 (lakhs vs crores) put it back in line?
    const fixed = tooSmall ? current * 100 : current / 100;
    const fits = fixed >= Math.min(prev, next) / 2 && fixed <= Math.max(prev, next) * 2;
    suspects.push({ id: sorted[i].id, suggestedFactor: fits ? (tooSmall ? 100 : 0.01) : null });
  }
  return suspects;
}

// A date more than a year before BOTH neighbours (in ID order) may be wrong.
export function findOddDates(records) {
  const sorted = [...records].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  const yearBefore = (iso) => `${Number(iso.slice(0, 4)) - 1}${iso.slice(4)}`;
  return sorted.slice(1, -1).flatMap((r, i) => {
    const [prev, next] = [sorted[i], sorted[i + 2]];
    if (!(r.filed < yearBefore(prev.filed) && r.filed < yearBefore(next.filed))) return [];
    return [makeIssue('warning', 'ODD_FILING_DATE',
      `Filing date ${r.filed} may be wrong: it is over a year earlier than ${prev.id} and ${next.id}`, [r.id])];
  });
}

// Accounts filed after 31 December following the April to March year end.
export function findLateAccounts(records) {
  return records
    .filter((r) => r.form === 'Accounts' && r.filed > `${fyStart(r.financial_year) + 1}-12-31`)
    .map((r) => makeIssue('info', 'LATE_ACCOUNTS', `FY ${r.financial_year} accounts were filed later than usual (${r.filed})`, [r.id]));
}
