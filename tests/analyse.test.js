import { test, expect } from 'vitest';
import { expectedYears, findMissingYears, findSuspectValues } from '../src/domain/analyse.js';

const records = [
  { form: 'Incorporation', filed: '2019-02-01' },
  { form: 'Accounts', financial_year: '2020-21' },
];
test('years start at incorporation (April to March)', () => {
  expect(expectedYears(records)).toEqual(['2018-19', '2019-20', '2020-21']);
});
test('lists gaps for both forms', () => expect(findMissingYears(records)).toHaveLength(5));
test('flags a value far from both neighbours', () => {
  const accounts = [600, 9, 1100].map((revenueInr, i) => ({ id: `S${i}`, revenueInr, financial_year: `202${i}` }));
  expect(findSuspectValues(accounts)).toEqual([{ id: 'S1', suggestedFactor: 100 }]);
});
