export type StorageLike = {
  getItem: (name: string) => Promise<string | null>;
  setItem: (name: string, value: string) => Promise<void>;
  removeItem: (name: string) => Promise<void>;
};

/**
 * Browser storage can be unavailable in private mode, embedded previews, or
 * when a user has blocked site data. Persistence should improve the app, not
 * prevent the app from opening.
 */
export function createSafeStorage(storage: StorageLike): StorageLike {
  return {
    getItem: async (name) => {
      try {
        return await storage.getItem(name);
      } catch {
        return null;
      }
    },
    setItem: async (name, value) => {
      try {
        await storage.setItem(name, value);
      } catch {
        // Keep the current in-memory session usable when persistence is blocked.
      }
    },
    removeItem: async (name) => {
      try {
        await storage.removeItem(name);
      } catch {
        // Clearing saved data is best-effort when the platform storage is unavailable.
      }
    },
  };
}
