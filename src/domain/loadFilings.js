// Turns text into data, with readable errors.
export function parseFilings(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`filings.json is not valid JSON: ${error.message}`);
  }
}

// fetchFn can be replaced in tests.
export async function loadFilings(url = '/data/filings.json', fetchFn = fetch) {
  const response = await fetchFn(url);
  if (!response.ok) throw new Error(`Could not load ${url} (status ${response.status})`);
  return parseFilings(await response.text());
}
