import { readFileSync } from 'node:fs';
import { test, expect } from 'vitest';
import { buildDashboard } from '../src/domain/buildDashboard.js';
import { findOddDates, findLateAccounts } from '../src/domain/analyse.js';
import { validateRecord } from '../src/domain/validate.js';
import { buildStory } from '../src/domain/story.js';

const data = JSON.parse(readFileSync(new URL('../public/data/filings.json', import.meta.url), 'utf8'));
const ids = (issues) => issues.flatMap((i) => i.ids);

test('flags a date over a year before both ID neighbours', () => {
  const at = (id, filed) => ({ id, filed });
  expect(ids(findOddDates([at('S1', '2022-01-01'), at('S2', '2019-01-01'), at('S3', '2022-06-01')]))).toEqual(['S2']);
  // Exactly one year earlier is not "more than a year".
  expect(findOddDates([at('S1', '2022-01-01'), at('S2', '2021-01-01'), at('S3', '2022-01-01')])).toEqual([]);
});
test('flags accounts filed after 31 December following year end', () => {
  const at = (id, filed) => ({ id, filed, form: 'Accounts', financial_year: '2019-20' });
  expect(ids(findLateAccounts([at('A', '2020-12-31'), at('B', '2021-01-01')]))).toEqual(['B']);
});
test('finds both in the supplied file without changing it', () => {
  const copy = structuredClone(data);
  const { issues } = buildDashboard(data);
  expect(ids(issues.filter((i) => i.code === 'ODD_FILING_DATE'))).toEqual(['S1190']);
  expect(ids(issues.filter((i) => i.code === 'LATE_ACCOUNTS'))).toEqual(['S1129']);
  expect(data).toEqual(copy);
});
test('tells the story year by year from the data', () => {
  const story = buildStory(buildDashboard(data));
  const text = (year) => story.years.find((y) => y.year === year).lines.join(' ');
  expect(story.summary[0]).toContain(data.company);
  expect(text('2020-21')).toContain('No usable accounts');
  expect(text('2023-24')).toContain('not used');
  expect(text('2019-20')).toContain('a loss of');
  const renamed = buildStory(buildDashboard({ ...data, company: 'Other Ltd' }));
  expect(renamed.summary[0]).toContain('Other Ltd');
});
test('empty data gives an empty story', () => {
  expect(buildStory(buildDashboard({ company: 'X', filings: [] }))).toEqual({ summary: [], years: [] });
});
test('rejects negative revenue and bad directors', () => {
  const account = { id: 'A', form: 'Accounts', filed: '2020-01-01', financial_year: '2019-20', unit: 'lakhs', revenue: -1, profit: -2 };
  expect(validateRecord(account)).toEqual(['revenue is negative']);
  const inc = { id: 'B', form: 'Incorporation', filed: '2020-01-01', capital_inr: 1 };
  for (const directors of ['Meera', [], [1], ['  ']]) {
    expect(validateRecord({ ...inc, directors })).toContain('directors is not a list of names');
  }
  expect(validateRecord({ ...inc, directors: ['Meera'] })).toEqual([]);
});
test('no percentage when either year is a loss', () => {
  const { series } = buildDashboard(data);
  expect(series.find((r) => r.year === '2019-20').profitChange).toMatchObject({ percent: null, status: 'turned to loss' });
});
