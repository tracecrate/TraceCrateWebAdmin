import { useCallback, useEffect, useRef, useState } from "react";
export function useList(fetcher) {
  const [page, setPage] = useState(null);
  const [number, setNumber] = useState(1);
  const [error, setError] = useState("");
  const latest = useRef(0);
  const load = useCallback(() => {
    const id = ++latest.current;
    setError("");
    return fetcher(number)
      .then((data) => id === latest.current && setPage(data))
      .catch((e) => id === latest.current && setError(e.message));
  }, [fetcher, number]);
  useEffect(() => {
    load();
  }, [load]);
  const run = (action) => action.then(load).catch((e) => setError(e.message));
  return { page, setNumber, error, load, run };
}
