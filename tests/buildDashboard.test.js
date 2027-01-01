import { readFileSync } from 'node:fs';
import { test, expect } from 'vitest';
import { buildDashboard } from '../src/domain/buildDashboard.js';

// Expected answers for the supplied file belong in tests, not in the app code.
const data = JSON.parse(readFileSync(new URL('../public/data/filings.json', import.meta.url), 'utf8'));
const row = (result, year) => result.series.find((r) => r.year === year);

test('finds the known problems without changing the data', () => {
  const copy = structuredClone(data);
  const result = buildDashboard(data);
  const ids = (code) => result.issues.filter((i) => i.code === code).flatMap((i) => i.ids);
  expect(ids('DUPLICATE')).toEqual(['S1081']);
  expect(ids('SUSPECT_VALUE')).toEqual(['S1239']);
  expect(ids('REVISED_ACCOUNTS')).toEqual(['S1171', 'S1166']);
  expect(ids('LOAN_ORDER')).toEqual(['S1190', 'S1102']);
  expect(row(result, '2020-21').status).toBe('missing');
  expect(row(result, '2023-24').revenue).toBeNull();
  expect(data).toEqual(copy);
});
test('optional unit correction', () => {
  const result = buildDashboard(data, { applyCorrections: true });
  expect(row(result, '2023-24').revenue).toBe(89_100_000);
  expect(row(result, '2024-25').revenueChange.percent).toBeCloseTo(26.2, 1);
});
