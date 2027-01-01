import { UNIT_TO_RUPEES, makeIssue } from './constants.js';

// Accepts YYYY-MM-DD or DD/MM/YYYY only. Returns ISO date or null.
export function normaliseDate(text) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!iso && !dmy) return null;
  const [y, m, d] = iso ? iso.slice(1) : [dmy[3], dmy[2], dmy[1]];
  const result = `${y}-${m}-${d}`;
  const date = new Date(`${result}T00:00:00Z`);
  // Rejects impossible dates such as 2021-02-30.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(result) ? result : null;
}

export const toRupees = (value, unit) => Math.round(value * UNIT_TO_RUPEES[unit]);

// Makes NEW objects; the input records are never changed.
export function normaliseRecords(records) {
  const result = [];
  const issues = [];
  for (const record of records) {
    const filed = normaliseDate(record.filed);
    if (!filed) {
      issues.push(makeIssue('error', 'BAD_DATE', `Unreadable date "${record.filed}"`, [record.id]));
      continue;
    }
    if (filed !== record.filed) {
      issues.push(makeIssue('info', 'DATE_FORMAT', `Date "${record.filed}" read as ${filed}`, [record.id]));
    }
    const copy = { ...record, filed };
    if (record.form === 'Accounts') {
      copy.revenueInr = toRupees(record.revenue, record.unit);
      copy.profitInr = toRupees(record.profit, record.unit);
    }
    result.push(copy);
  }
  return { records: result, issues };
}
