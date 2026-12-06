export type PersistLike = {
  hasHydrated: () => boolean;
  onFinishHydration: (callback: () => void) => () => void;
  rehydrate: () => void | Promise<unknown>;
};

export type HydrationResult = {
  hydrated: true;
  error: Error | null;
};

/**
 * Wait for persisted state without allowing an unavailable storage adapter to
 * block the first screen forever.
 */
export function hydratePersistedStore(persist: PersistLike, timeoutMs = 2500): Promise<HydrationResult> {
  if (persist.hasHydrated()) return Promise.resolve({ hydrated: true, error: null });

  return new Promise((resolve) => {
    let settled = false;
    let unsubscribe: () => void = () => undefined;
    const timer = setTimeout(() => settle(new Error('Saved progress could not be loaded in time.')), timeoutMs);
    const settle = (error: Error | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      unsubscribe();
      resolve({ hydrated: true, error });
    };

    unsubscribe = persist.onFinishHydration(() => settle(null));
    try {
      Promise.resolve(persist.rehydrate()).catch((error: unknown) => settle(error instanceof Error ? error : new Error('Saved progress could not be loaded.')));
    } catch (error) {
      settle(error instanceof Error ? error : new Error('Saved progress could not be loaded.'));
    }
  });
}
