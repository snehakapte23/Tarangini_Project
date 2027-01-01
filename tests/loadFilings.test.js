import { test, expect } from 'vitest';
import { loadFilings, parseFilings } from '../src/domain/loadFilings.js';

test('parses JSON and rejects broken text', () => {
  expect(parseFilings('{"filings":[]}')).toEqual({ filings: [] });
  expect(() => parseFilings('{')).toThrow('not valid JSON');
});
test('loads, and reports a failed request', async () => {
  const ok = async () => ({ ok: true, text: async () => '{"a":1}' });
  await expect(loadFilings('x', ok)).resolves.toEqual({ a: 1 });
  await expect(loadFilings('x', async () => ({ ok: false, status: 404 }))).rejects.toThrow('404');
});
