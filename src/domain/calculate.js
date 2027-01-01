// Profit as a percentage of revenue. null when it cannot be worked out.
export function profitMargin(profit, revenue) {
  if (profit == null || !revenue) return null;
  return (profit / revenue) * 100;
}

// Difference in rupees, plus a percentage only if the old value was positive.
export function yearChange(current, previous) {
  if (current == null || previous == null) return null;
  const amount = current - previous;
  // A percentage is only clear when neither year is a loss.
  const percent = previous > 0 && current >= 0 ? (amount / previous) * 100 : null;
  let status = amount > 0 ? 'increased' : amount < 0 ? 'decreased' : 'unchanged';
  if (previous <= 0 && current > 0) status = 'turned profitable';
  if (previous >= 0 && current < 0) status = 'turned to loss';
  if (previous < 0 && current < 0) status = amount > 0 ? 'loss narrowed' : amount < 0 ? 'loss widened' : 'loss unchanged';
  return { amount, percent, status };
}

// One row per year. Changes are only between consecutive, usable years.
export function buildYearlySeries(years, accounts, suspects = [], applyCorrections = false) {
  let previous = null;
  return years.map((year) => {
    const record = accounts.find((r) => r.financial_year === year);
    const suspect = record && suspects.find((s) => s.id === record.id);
    let status = record ? 'ok' : 'missing';
    let factor = 1;
    if (suspect) {
      if (applyCorrections && suspect.suggestedFactor) {
        status = 'corrected';
        factor = suspect.suggestedFactor;
      } else status = 'suspect';
    }
    const usable = status === 'ok' || status === 'corrected';
    const revenue = usable ? Math.round(record.revenueInr * factor) : null;
    const profit = usable ? Math.round(record.profitInr * factor) : null;

    const row = {
      year,
      filingId: record?.id ?? null,
      status,
      reportedRevenue: record?.revenueInr ?? null,
      reportedProfit: record?.profitInr ?? null,
      revenue,
      profit,
      margin: profitMargin(profit, revenue),
      revenueChange: yearChange(revenue, previous?.revenue), // use .percent / .amount
      profitChange: yearChange(profit, previous?.profit),
    };
    previous = row;
    return row;
  });
}
