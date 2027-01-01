// Prints the results. Add --corrected to apply suggested unit corrections.
import { readFileSync } from 'node:fs';
import { parseFilings } from '../src/domain/loadFilings.js';
import { buildDashboard } from '../src/domain/buildDashboard.js';

const text = readFileSync(new URL('../public/data/filings.json', import.meta.url), 'utf8');
const result = buildDashboard(parseFilings(text), { applyCorrections: process.argv.includes('--corrected') });
const lakh = (v) => (v == null ? '-' : (v / 100_000).toFixed(1));
const pct = (v) => (v == null ? '-' : `${v.toFixed(1)}%`);

console.log(`${result.company} (amounts in INR lakh)`);
console.table(result.series.map((r) => ({
  year: r.year, id: r.filingId, status: r.status,
  revenue: lakh(r.revenue), profit: lakh(r.profit), margin: pct(r.margin),
  revenueYoY: pct(r.revenueChange?.percent), profitChange: lakh(r.profitChange?.amount),
})));
for (const i of result.issues) console.log(`[${i.severity}] ${i.code} ${i.ids.join(', ')}: ${i.message}`);
