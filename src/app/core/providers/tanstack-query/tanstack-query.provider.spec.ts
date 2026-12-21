import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

const captures = vi.hoisted(() => ({
  storage: undefined as
    | undefined
    | {
        getItem: (key: string) => Promise<string | null>;
        setItem: (key: string, value: string) => Promise<void>;
        removeItem: (key: string) => Promise<void>;
      },
  queryClientFactory: undefined as undefined | (() => unknown),
  persistOptionsFactory: undefined as undefined | (() => unknown),
}));

vi.mock('@tanstack/angular-query', () => ({
  QueryClient: class {},
  provideTanStackQuery: vi.fn((queryClientFactory: () => unknown, persistOptions: unknown) => {
    captures.queryClientFactory = queryClientFactory;
    return persistOptions;
  }),
}));

vi.mock('@tanstack/angular-query-persist-client', () => ({
  withPersistQueryClient: vi.fn((persistOptionsFactory: () => unknown) => {
    captures.persistOptionsFactory = persistOptionsFactory;
    return {};
  }),
}));

vi.mock('@tanstack/query-async-storage-persister', () => ({
  createAsyncStoragePersister: vi.fn((options: { storage: typeof captures.storage }) => {
    captures.storage = options.storage;
    return {};
  }),
}));

import { provideTanstackQuery } from './tanstack-query.provider';

describe('provideTanstackQuery', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('provides the persisted query client', () => {
    TestBed.configureTestingModule({ providers: [provideTanstackQuery()] });

    expect(captures.storage).toBeDefined();
  });

  it('creates the query client and persisted query options', () => {
    provideTanstackQuery();

    expect(captures.queryClientFactory?.()).toBeDefined();
    expect(captures.persistOptionsFactory?.()).toBeDefined();
  });

  it('uses browser storage successfully', async () => {
    localStorage.setItem('cache-key', 'cached');

    await expect(captures.storage?.getItem('cache-key')).resolves.toBe('cached');

    await captures.storage?.setItem('cache-key', 'updated');
    expect(localStorage.getItem('cache-key')).toBe('updated');

    await captures.storage?.removeItem('cache-key');
    expect(localStorage.getItem('cache-key')).toBeNull();
  });

  it('falls back safely when browser storage throws', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const removeItem = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    await expect(captures.storage?.getItem('cache-key')).resolves.toBeNull();
    await expect(captures.storage?.setItem('cache-key', 'value')).resolves.toBeUndefined();
    await expect(captures.storage?.removeItem('cache-key')).resolves.toBeUndefined();

    getItem.mockRestore();
    setItem.mockRestore();
    removeItem.mockRestore();
  });
});
