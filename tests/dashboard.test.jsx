import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { test, expect } from 'vitest';
import Dashboard from '../src/components/Dashboard.jsx';

test('dashboard renders the supplied file', () => {
  const data = JSON.parse(readFileSync(new URL('../public/data/filings.json', import.meta.url), 'utf8'));
  const html = renderToString(<Dashboard data={data} />);
  expect(html).toContain('Tarangini Packaging');
  expect(html).toContain('Filing history');
});
