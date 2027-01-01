import { readFileSync } from 'node:fs';
import { test, expect } from 'vitest';
import { buildDashboard } from '../src/domain/buildDashboard.js';
import { tableRows, searchAndSort } from '../src/utils/table.js';
import { ALERT_INFO } from '../src/utils/alerts.js';

const data = JSON.parse(readFileSync(new URL('../public/data/filings.json', import.meta.url), 'utf8'));
const result = buildDashboard(data);
const rows = tableRows(data.filings, result.issues);

test('keeps every original record and marks duplicates and revisions', () => {
  expect(rows).toHaveLength(data.filings.length);
  expect(rows.filter((r) => r.id === 'S1081').map((r) => r.marks)).toEqual(['Duplicate: counted copy', 'Duplicate: extra copy, not counted']);
  expect(rows.find((r) => r.id === 'S1166').marks).toBe('Replaced by S1171');
});
test('searches, and sorts by actual date with blanks last', () => {
  expect(searchAndSort(rows, 'farah', { key: 'id', dir: 1 }).map((r) => r.id)).toEqual(['S1131']);
  expect(searchAndSort(rows, '', { key: 'filed', dir: 1 })[1].id).toBe('S1014');
  expect(searchAndSort(rows, '', { key: 'revenue', dir: -1 })[0].id).toBe('S1266');
});
test('keeps reported and assumed values separate', () => {
  expect(result.suspects[0]).toMatchObject({ id: 'S1239', reportedRevenue: 891_000, possibleRevenue: 89_100_000, possibleProfit: 7_700_000 });
});
test('every alert explains its handling', () => {
  for (const issue of result.issues) expect(ALERT_INFO[issue.code]).toBeDefined();
});
