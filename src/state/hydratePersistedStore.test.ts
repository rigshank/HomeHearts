import { describe, expect, it, vi } from 'vitest';
import { hydratePersistedStore, type PersistLike } from './hydratePersistedStore';

const persistMock = (rehydrate: PersistLike['rehydrate']): PersistLike => ({
  hasHydrated: () => false,
  onFinishHydration: vi.fn(() => () => undefined),
  rehydrate,
});

describe('hydratePersistedStore', () => {
  it('settles with a recoverable error when persistence rejects', async () => {
    const result = await hydratePersistedStore(persistMock(() => Promise.reject(new Error('storage blocked'))));

    expect(result.hydrated).toBe(true);
    expect(result.error?.message).toBe('storage blocked');
  });

  it('settles successfully when the persistence listener finishes', async () => {
    const persist = persistMock(() => new Promise<void>(() => undefined));
    let completeHydration: (() => void) | undefined;
    vi.mocked(persist.onFinishHydration).mockImplementation((callback) => {
      completeHydration = callback;
      return () => undefined;
    });

    const promise = hydratePersistedStore(persist);
    completeHydration?.();

    await expect(promise).resolves.toEqual({ hydrated: true, error: null });
  });
});
