import { makeIssue } from './constants.js';
import { validateDataset } from './validate.js';
import { normaliseRecords } from './normalise.js';
import { removeDuplicates, selectAccounts, checkLoanOrder } from './reconcile.js';
import { expectedYears, findMissingYears, findSuspectValues, findOddDates, findLateAccounts } from './analyse.js';
import { buildYearlySeries } from './calculate.js';

// Runs every step in order.
export function buildDashboard(data, { applyCorrections = false } = {}) {
  const checked = validateDataset(data);
  const normal = normaliseRecords(checked.valid);
  const deduped = removeDuplicates(normal.records);
  const selected = selectAccounts(deduped.records);
  const suspects = findSuspectValues(selected.accounts);

  const suspectIssues = suspects.map((s) =>
    makeIssue('warning', 'SUSPECT_VALUE',
      s.suggestedFactor ? `Revenue looks off by a factor of 100; check the unit` : 'Revenue is far from neighbouring years',
      [s.id]));

  return {
    company: data.company,
    note: data.note,
    records: deduped.records,
    suspects: suspects.map((s) => {
      const r = selected.accounts.find((a) => a.id === s.id);
      const apply = (v) => (s.suggestedFactor ? Math.round(v * s.suggestedFactor) : null);
      return { ...s, year: r.financial_year, unit: r.unit, filedRevenue: r.revenue, filedProfit: r.profit,
        reportedRevenue: r.revenueInr, reportedProfit: r.profitInr,
        possibleRevenue: apply(r.revenueInr), possibleProfit: apply(r.profitInr) };
    }),
    series: buildYearlySeries(expectedYears([...data.filings.filter((r) => /^\d{4}-\d{2}$/.test(r?.financial_year)), ...deduped.records]), selected.accounts, suspects, applyCorrections),
    issues: [checked, normal, deduped, selected].flatMap((step) => step.issues)
      .concat(checkLoanOrder(deduped.records), findMissingYears(deduped.records), suspectIssues,
        findOddDates(deduped.records), findLateAccounts(deduped.records)),
  };
}
