import { describe, it, expect, vi, afterEach } from 'vitest';
import { getData } from './client';

afterEach(() => vi.unstubAllGlobals());

describe('getData', () => {
  it('returns parsed JSON on a successful response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ a: 1 }) })));
    await expect(getData<{ a: number }>('station')).resolves.toEqual({ a: 1 });
  });

  it('throws with the HTTP status when the response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) })));
    await expect(getData('station')).rejects.toThrow('404');
  });
});
