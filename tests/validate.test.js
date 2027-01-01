import { test, expect } from 'vitest';
import { validateRecord, validateDataset } from '../src/domain/validate.js';

const good = { id: 'A', form: 'Accounts', filed: '2020-01-01', financial_year: '2019-20', unit: 'lakhs', revenue: 1, profit: 0 };

test('accepts a good record, including zero profit', () => expect(validateRecord(good)).toEqual([]));
test('reports missing and wrong fields', () => {
  const problems = validateRecord({ ...good, financial_year: null, unit: 'millions', revenue: '5' });
  expect(problems).toHaveLength(3);
});
test('throws without a filings array and sets bad rows aside', () => {
  expect(() => validateDataset({})).toThrow('filings');
  const result = validateDataset({ filings: [good, null] });
  expect(result.valid).toHaveLength(1);
  expect(result.issues).toHaveLength(1);
});
