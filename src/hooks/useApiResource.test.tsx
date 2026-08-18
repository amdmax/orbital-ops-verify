import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useApiResource } from './useApiResource';

type FetchImpl = () => Promise<{ ok: boolean; status?: number; json: () => Promise<unknown> }>;

function mockFetch(impl: FetchImpl): void {
  vi.stubGlobal('fetch', vi.fn(impl));
}

afterEach(() => vi.unstubAllGlobals());

describe('useApiResource', () => {
  it('loads data and clears the loading flag', async () => {
    mockFetch(async () => ({ ok: true, json: async () => ({ hello: 'world' }) }));
    const { result } = renderHook(() => useApiResource<{ hello: string }>('thing', { retryLimit: 0 }));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ hello: 'world' });
    expect(result.current.error).toBeNull();
  });

  it('surfaces the error once retries are exhausted', async () => {
    mockFetch(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    const { result } = renderHook(() => useApiResource('thing', { retryLimit: 0 }));
    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.error).toContain('500');
    expect(result.current.data).toBeNull();
  });

  it('retries a transient failure before succeeding', async () => {
    let calls = 0;
    mockFetch(async () => {
      calls += 1;
      return calls < 2
        ? { ok: false, status: 503, json: async () => ({}) }
        : { ok: true, json: async () => ({ ok: 1 }) };
    });
    const { result } = renderHook(() => useApiResource<{ ok: number }>('thing', { retryLimit: 3, retryDelayMs: 1 }));
    await waitFor(() => expect(result.current.data).toEqual({ ok: 1 }), { timeout: 3000 });
    expect(calls).toBeGreaterThanOrEqual(2);
  });

  it('refetches when retry() is called', async () => {
    let calls = 0;
    mockFetch(async () => {
      calls += 1;
      return { ok: true, json: async () => ({ n: calls }) };
    });
    const { result } = renderHook(() => useApiResource<{ n: number }>('thing', { retryLimit: 0 }));
    await waitFor(() => expect(result.current.data).toEqual({ n: 1 }));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.data).toEqual({ n: 2 }));
  });
});
