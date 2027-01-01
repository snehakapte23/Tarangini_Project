import { test, expect } from 'vitest';
import { buildDashboard } from '../src/domain/buildDashboard.js';
import { companyProfile } from '../src/domain/profile.js';

const account = (id, fy, extra = {}) => ({
  id, form: 'Accounts', filed: '2023-01-01', financial_year: fy, unit: 'lakhs', revenue: 10, profit: 1, ...extra,
});
const run = (...filings) => buildDashboard({ company: 'Test', filings });
const codes = (result) => result.issues.map((i) => i.code);

test.each(['2021-02-30', '31/04/2021', '2021/01/01', 'yesterday'])('invalid date %s is rejected', (filed) => {
  const result = run(account('A', '2020-21'), account('B', '2021-22', { filed }));
  expect(codes(result)).toContain('BAD_DATE');
  expect(result.series.at(-1)).toMatchObject({ year: '2021-22', status: 'missing', revenue: null });
});
test('unknown unit is rejected, not guessed', () => {
  const result = run(account('A', '2020-21'), account('B', '2021-22', { unit: 'millions' }));
  expect(result.issues[0].message).toContain('unknown unit');
  expect(result.series.at(-1).revenue).toBeNull();
});
test('conflicting IDs exclude both versions', () => {
  const result = run(account('A', '2020-21'), account('B', '2021-22'), account('B', '2021-22', { revenue: 99 }));
  expect(codes(result)).toContain('ID_CONFLICT');
  expect(result.records.map((r) => r.id)).toEqual(['A']);
});
test('a missing year is a gap (null), never zero', () => {
  const gap = run(account('A', '2019-20'), account('B', '2021-22')).series[1];
  expect(gap).toMatchObject({ status: 'missing', revenue: null, profit: null, margin: null });
});
test('current directors follow joins and exits', () => {
  const profile = companyProfile([
    { form: 'Incorporation', filed: '2016-01-01', directors: ['A', 'B'] },
    { form: 'Director left', filed: '2020-01-01', name: 'B' },
    { form: 'Director joined', filed: '2020-01-01', name: 'C' },
  ]);
  expect(profile.directors).toEqual(['A', 'C']);
});
