import { useCallback, useEffect, useState } from 'react';
import { loadFilings } from '../domain/loadFilings.js';
import { validateDataset } from '../domain/validate.js';

export function useFilings() {
  const [state, setState] = useState({ data: null, error: null });
  const load = useCallback(() => {
    setState({ data: null, error: null });
    loadFilings()
      .then((data) => {
        validateDataset(data); // fail early on a badly shaped file
        setState({ data, error: null });
      })
      .catch((error) => setState({ data: null, error: error.message }));
  }, []);
  useEffect(load, [load]);
  return { ...state, retry: load };
}
