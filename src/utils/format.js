export const DISCLAIMER = 'Disclaimer: this company and all its data are fictional and have not been independently verified. Do not use them for any financial or legal decision.';

export function money(v) {
  if (v == null) return 'Not available';
  const sign = v < 0 ? '−' : '';
  const a = Math.abs(v);
  return a >= 1e7 ? `${sign}₹${(a / 1e7).toFixed(2)} Cr` : `${sign}₹${(a / 1e5).toFixed(2)} L`;
}
export const percent = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`);
export const date = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const STATUS = { ok: 'Reported', corrected: 'Unit corrected', suspect: 'Excluded: suspect', missing: 'Not in file' };
