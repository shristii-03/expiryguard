import { useCallback, useEffect, useState } from "react";

// Loads data and tracks loading and error states.
// `load` must be stable (wrap it in useCallback or pass a function from `api`).
export function useFetch(load) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // Ignore a slow, older response if a newer request has started
    let ignore = false;
    setState((previous) => ({ ...previous, loading: true }));

    load()
      .then((data) => !ignore && setState({ data, error: "", loading: false }))
      .catch((e) => !ignore && setState({ data: null, error: e.message, loading: false }));

    return () => {
      ignore = true;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...state, reload };
}
