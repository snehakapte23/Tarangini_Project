import { REQUIRED_FIELDS, NUMBER_FIELDS, UNIT_TO_RUPEES, fyLabel, fyStart, makeIssue } from './constants.js';

// Returns a list of problems for one record (empty list = valid).
export function validateRecord(record) {
  if (!record || typeof record !== 'object') return ['record is not an object'];
  const problems = [];
  const required = REQUIRED_FIELDS[record.form];
  if (!required) problems.push(`unknown form "${record.form}"`);

  for (const field of ['id', 'filed', ...(required ?? [])]) {
    const value = record[field];
    if (value === undefined || value === null || value === '') problems.push(`missing ${field}`);
  }
  for (const field of NUMBER_FIELDS) {
    if (record[field] != null && !Number.isFinite(record[field])) problems.push(`${field} is not a number`);
  }
  if (record.revenue < 0) problems.push('revenue is negative');
  const { directors } = record;
  if (directors != null && !(Array.isArray(directors) && directors.length > 0 && directors.every((d) => typeof d === 'string' && d.trim()))) {
    problems.push('directors is not a list of names');
  }
  if (record.unit != null && !Object.hasOwn(UNIT_TO_RUPEES, record.unit)) {
    problems.push(`unknown unit "${record.unit}"`);
  }
  const fy = record.financial_year;
  if (fy != null && !(/^\d{4}-\d{2}$/.test(fy) && fyLabel(fyStart(fy)) === fy)) {
    problems.push(`bad financial_year "${fy}"`);
  }
  return problems;
}

// Throws if the file is unusable; sets aside individual bad records.
export function validateDataset(data) {
  if (!Array.isArray(data?.filings)) throw new Error('Expected an object with a "filings" array');
  const valid = [];
  const issues = [];
  data.filings.forEach((record, index) => {
    const problems = validateRecord(record);
    if (problems.length === 0) valid.push(record);
    else issues.push(makeIssue('error', 'INVALID_RECORD', `Row ${index + 1}: ${problems.join(', ')}`, [record?.id]));
  });
  return { valid, issues };
}
