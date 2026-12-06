import { describe, expect, it, vi } from 'vitest';
import { createSafeStorage, type StorageLike } from './safeStorage';

const failingStorage = (): StorageLike => ({
  getItem: vi.fn().mockRejectedValue(new Error('storage blocked')),
  setItem: vi.fn().mockRejectedValue(new Error('storage blocked')),
  removeItem: vi.fn().mockRejectedValue(new Error('storage blocked')),
});

describe('createSafeStorage', () => {
  it('returns no saved value when the browser storage read fails', async () => {
    const storage = createSafeStorage(failingStorage());

    await expect(storage.getItem('homehearts-progress-v1')).resolves.toBeNull();
  });

  it('swallows browser storage write and remove failures', async () => {
    const storage = createSafeStorage(failingStorage());

    await expect(storage.setItem('homehearts-progress-v1', '{}')).resolves.toBeUndefined();
    await expect(storage.removeItem('homehearts-progress-v1')).resolves.toBeUndefined();
  });
});
