import { makeIssue } from './constants.js';

// Same content gives the same key, whatever the property order.
const contentKey = (record) => JSON.stringify(Object.keys(record).sort().map((k) => [k, record[k]]));

// Exact duplicates are counted once. Same ID with different content is excluded.
export function removeDuplicates(records) {
  const groups = new Map();
  for (const record of records) groups.set(record.id, [...(groups.get(record.id) ?? []), record]);

  const unique = [];
  const issues = [];
  for (const [id, group] of groups) {
    if (new Set(group.map(contentKey)).size > 1) {
      issues.push(makeIssue('error', 'ID_CONFLICT', 'Same ID with different content; excluded until checked', [id]));
      continue;
    }
    if (group.length > 1) {
      issues.push(makeIssue('warning', 'DUPLICATE', `Appears ${group.length} times; counted once`, [id]));
    }
    unique.push(group[0]);
  }
  return { records: unique, issues };
}

const isRevised = (record) => /revised/i.test(record.note ?? '');

// One set of accounts per year: "Revised" wins, then the latest filing date.
export function selectAccounts(records) {
  const byYear = new Map();
  for (const r of records.filter((r) => r.form === 'Accounts')) {
    byYear.set(r.financial_year, [...(byYear.get(r.financial_year) ?? []), r]);
  }
  const accounts = [];
  const issues = [];
  for (const [year, versions] of byYear) {
    const sorted = [...versions].sort((a, b) => isRevised(b) - isRevised(a) || b.filed.localeCompare(a.filed));
    accounts.push(sorted[0]);
    if (sorted.length > 1) {
      issues.push(makeIssue('warning', 'REVISED_ACCOUNTS', `FY ${year}: using ${sorted[0].id}`, sorted.map((r) => r.id)));
    }
  }
  return { accounts, issues };
}

// A repayment dated before every matching loan registration is suspicious.
export function checkLoanOrder(records) {
  const same = (a, b) => a.lender === b.lender && a.amount_inr === b.amount_inr;
  return records
    .filter((r) => r.form === 'Loan repaid')
    .flatMap((repaid) => {
      const loans = records.filter((r) => r.form === 'Loan registered' && same(r, repaid));
      if (loans.length === 0 || loans.some((loan) => loan.filed <= repaid.filed)) return [];
      return [makeIssue('warning', 'LOAN_ORDER', 'Loan repaid before it was registered', [repaid.id, ...loans.map((l) => l.id)])];
    });
}
