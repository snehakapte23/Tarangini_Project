import { test, expect } from 'vitest';
import { removeDuplicates, selectAccounts, checkLoanOrder } from '../src/domain/reconcile.js';

test('counts duplicates once and excludes conflicts', () => {
  const result = removeDuplicates([{ id: 'A', x: 1 }, { x: 1, id: 'A' }, { id: 'B', x: 1 }, { id: 'B', x: 2 }]);
  expect(result.records.map((r) => r.id)).toEqual(['A']);
  expect(result.issues.map((i) => i.code)).toEqual(['DUPLICATE', 'ID_CONFLICT']);
});
test('prefers revised accounts', () => {
  const base = { form: 'Accounts', financial_year: '2021-22' };
  const { accounts } = selectAccounts([
    { ...base, id: 'new', filed: '2023-01-01' },
    { ...base, id: 'rev', filed: '2022-12-01', note: 'Revised' },
  ]);
  expect(accounts[0].id).toBe('rev');
});
test('flags repayment before registration', () => {
  const loan = { lender: 'L', amount_inr: 10 };
  const issues = checkLoanOrder([
    { ...loan, id: 'r', form: 'Loan repaid', filed: '2019-01-01' },
    { ...loan, id: 'g', form: 'Loan registered', filed: '2020-01-01' },
  ]);
  expect(issues[0].ids).toEqual(['r', 'g']);
});
