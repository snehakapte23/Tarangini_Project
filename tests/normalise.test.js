import { test, expect } from 'vitest';
import { normaliseDate, toRupees, normaliseRecords } from '../src/domain/normalise.js';

test('dates', () => {
  expect(normaliseDate('29/10/2019')).toBe('2019-10-29');
  expect(normaliseDate('2021-02-30')).toBeNull();
  expect(normaliseDate('soon')).toBeNull();
});
test('units', () => {
  expect(toRupees(96.4, 'lakhs')).toBe(9_640_000);
  expect(toRupees(6.38, 'crores')).toBe(63_800_000);
});
test('does not change the input', () => {
  const input = [{ id: 'A', form: 'Accounts', filed: '01/02/2020', unit: 'rupees', revenue: 5, profit: 1 }];
  const copy = structuredClone(input);
  expect(normaliseRecords(input).records[0].filed).toBe('2020-02-01');
  expect(input).toEqual(copy);
});
