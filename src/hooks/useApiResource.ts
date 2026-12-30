import { useCallback, useEffect, useRef, useState } from "react";

export interface ApiResourceState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  lastSuccessAt: number | null;
  reload: () => void;
}

export function useApiResource<T>(
  fetcher: () => Promise<T>,
  fallback: T,
): ApiResourceState<T> {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSuccessAt, setLastSuccessAt] = useState<number | null>(null);
  const fetcherRef = useRef(fetcher);
  const requestId = useRef(0);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const load = useCallback(() => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    fetcherRef
      .current()
      .then((result) => {
        if (requestId.current === id) {
          setData(result);
          setLastSuccessAt(Date.now());
        }
      })
      .catch((cause: unknown) => {
        if (requestId.current !== id) return;
        setError(
          cause instanceof Error ? cause.message : "Failed to load live data",
        );
      })
      .finally(() => {
        if (requestId.current === id) setLoading(false);
      });
  }, []);

  const invalidate = useCallback(() => {
    requestId.current++;
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/dependency change
    load();
    // Invalidate whichever request is newest at unmount, including reloads.
    return invalidate;
  }, [load, invalidate]);

  return { data, loading, error, lastSuccessAt, reload: load };
}
