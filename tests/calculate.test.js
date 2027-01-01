import { test, expect } from 'vitest';
import { profitMargin, yearChange, buildYearlySeries } from '../src/domain/calculate.js';

test('margin handles zero revenue', () => {
  expect(profitMargin(10, 100)).toBe(10);
  expect(profitMargin(10, 0)).toBeNull();
});
test('no percentage from a negative base', () => {
  expect(yearChange(5, -5)).toEqual({ amount: 10, percent: null, status: 'turned profitable' });
  expect(yearChange(150, 100).percent).toBe(50);
});
test('no change across a missing year', () => {
  const accounts = [
    { id: 'a', financial_year: '2019-20', revenueInr: 100, profitInr: 1 },
    { id: 'b', financial_year: '2021-22', revenueInr: 200, profitInr: 2 },
  ];
  const rows = buildYearlySeries(['2019-20', '2020-21', '2021-22'], accounts);
  expect(rows[1].status).toBe('missing');
  expect(rows[2].revenueChange).toBeNull();
});
