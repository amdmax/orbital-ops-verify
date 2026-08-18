// The one shared fetch abstraction. Owns loading, error, bounded retry,
// cancellation on unmount, and optional polling. Every panel uses it, so the
// fetch/retry dance exists exactly once and is typed via getData<T>.

import { useCallback, useEffect, useState } from 'react';
import { getData } from '../api/client';
import { RETRY_DELAY_MS, RETRY_LIMIT } from '../config';

export interface ApiResourceState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export interface ApiResourceOptions {
  retryLimit?: number;
  retryDelayMs?: number;
  pollIntervalMs?: number;
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function useApiResource<T>(path: string, options: ApiResourceOptions = {}): ApiResourceState<T> {
  const { retryLimit = RETRY_LIMIT, retryDelayMs = RETRY_DELAY_MS, pollIntervalMs } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const run = (): void => {
      setLoading(true);
      setError(null);
      getData<T>(path)
        .then((result) => {
          if (cancelled) return;
          setData(result);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          if (attempt < retryLimit) {
            attempt += 1;
            retryTimer = setTimeout(run, retryDelayMs);
          } else {
            setError(messageOf(err));
            setLoading(false);
          }
        });
    };

    run();

    const pollTimer = pollIntervalMs
      ? setInterval(() => setReloadKey((k) => k + 1), pollIntervalMs)
      : undefined;

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [path, reloadKey, retryLimit, retryDelayMs, pollIntervalMs]);

  return { data, loading, error, retry };
}
