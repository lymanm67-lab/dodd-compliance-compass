import { useState, useCallback } from "react";

interface UseDataFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Generic data fetching hook with loading, error, and retry states.
 * Use this in pages to standardize data fetching patterns.
 */
export function useDataFetch<T>(
  fetchFn: () => Promise<T>,
  deps: unknown[] = []
): UseDataFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // Auto-fetch on mount / dep change
  useState(() => { fetch(); });

  return { data, loading, error, retry: fetch };
}
