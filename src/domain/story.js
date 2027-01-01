import { companyProfile } from './profile.js';
import { fyLabel } from './constants.js';
import { money, date } from '../utils/format.js';

const financialYearOf = (iso) => fyLabel(Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 4 ? 1 : 0));

const EVENTS = {
  Incorporation: (r) => `Company incorporated with ${r.directors.join(' and ')} as directors`,
  'Share allotment': (r) => `${r.shares.toLocaleString('en-IN')} shares allotted for ${money(r.raised_inr)}`,
  'Loan registered': (r) => `Loan of ${money(r.amount_inr)} from ${r.lender} registered`,
  'Loan repaid': (r) => `Loan of ${money(r.amount_inr)} from ${r.lender} shown as repaid`,
  'Director joined': (r) => `${r.name} joined as director`,
  'Director left': (r) => `${r.name} left as director`,
};

const result_ = (profit) => (profit < 0 ? `a loss of ${money(-profit)}` : `a profit of ${money(profit)}`);

function accountsLine(row) {
  if (row.status === 'missing') return 'No usable accounts for this year are in the file.';
  if (row.status === 'suspect') return `Accounts ${row.filingId} look wrong, so their figures are not used.`;
  const assumed = row.status === 'corrected' ? ' (assumed unit correction)' : '';
  return `Revenue ${money(row.revenue)} with ${result_(row.profit)}${assumed}, filing ${row.filingId}.`;
}

// Everything here comes from the processed data; nothing is typed in for one company.
export function buildStory({ company, series, records, issues }) {
  const events = records.filter((r) => EVENTS[r.form]).sort((a, b) => a.filed.localeCompare(b.filed));
  const labels = [...new Set([...series.map((r) => r.year), ...events.map((r) => financialYearOf(r.filed))])].sort();

  const years = labels.map((year) => {
    const row = series.find((r) => r.year === year);
    const lines = events
      .filter((r) => financialYearOf(r.filed) === year)
      .map((r) => {
        const doubt = issues.some((i) => i.code === 'ODD_FILING_DATE' && i.ids.includes(r.id));
        return `${EVENTS[r.form](r)}, filed ${date(r.filed)} (${r.id}${doubt ? ', date may be wrong' : ''}).`;
      });
    if (row) lines.unshift(accountsLine(row));
    return { year, lines };
  });

  const summary = [];
  const { incorporation } = companyProfile(records);
  if (incorporation) summary.push(`${company} was incorporated on ${date(incorporation.filed)}.`);
  const usable = series.filter((r) => r.revenue != null);
  if (usable.length > 0) {
    const [first, last] = [usable[0], usable.at(-1)];
    summary.push(first === last
      ? `The only usable accounts are for FY ${last.year}: revenue ${money(last.revenue)} with ${result_(last.profit)}.`
      : `Revenue was ${money(first.revenue)} in FY ${first.year} and ${money(last.revenue)} in FY ${last.year}, which ended with ${result_(last.profit)}.`);
    const losses = usable.filter((r) => r.profit < 0).map((r) => r.year);
    summary.push(losses.length ? `Loss-making years: ${losses.join(', ')}.` : 'No usable year shows a loss.');
  } else if (records.length > 0) summary.push('There are no usable accounts.');
  const gaps = series.filter((r) => r.revenue == null).map((r) => r.year);
  if (gaps.length) summary.push(`Figures are missing or not used for FY ${gaps.join(', ')}.`);

  return { summary, years };
}
