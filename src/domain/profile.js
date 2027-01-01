// Company facts worked out from the events in date order.
export function companyProfile(records) {
  const ordered = [...records].sort((a, b) => a.filed.localeCompare(b.filed));
  const directors = new Set();
  for (const r of ordered) {
    if (r.form === 'Incorporation') r.directors.forEach((d) => directors.add(d));
    if (r.form === 'Director joined') directors.add(r.name);
    if (r.form === 'Director left') directors.delete(r.name);
  }
  const incorporation = ordered.find((r) => r.form === 'Incorporation');
  const latestReturn = ordered
    .filter((r) => r.form === 'Annual return')
    .sort((a, b) => a.financial_year.localeCompare(b.financial_year))
    .at(-1);
  return { incorporation, directors: [...directors], latestReturn };
}
