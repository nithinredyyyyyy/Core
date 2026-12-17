import { useCallback, useEffect, useRef, useState } from "react";

export interface ApiResourceState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useApiResource<T>(
  fetcher: () => Promise<T>,
  fallback: T,
): ApiResourceState<T> {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  const fallbackRef = useRef(fallback);

  useEffect(() => {
    fetcherRef.current = fetcher;
    fallbackRef.current = fallback;
  }, [fetcher, fallback]);

  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetcherRef
      .current()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause.message : "Failed to load live data",
        );
        setData(fallbackRef.current);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/dependency change
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}