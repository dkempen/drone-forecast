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

interface TestPersistedQuery {
  queryKey: unknown[];
  queryHash: string;
  state: {
    dataUpdatedAt: number;
    data: { value: string };
  };
}

interface TestPersistedCache {
  timestamp: number;
  buster: string;
  clientState: {
    mutations: unknown[];
    queries: TestPersistedQuery[];
  };
}

function createQuery(timestamp: number, dataSize = 10): TestPersistedQuery {
  return {
    queryKey: ['weather', timestamp],
    queryHash: `weather-${timestamp}`,
    state: {
      dataUpdatedAt: timestamp,
      data: { value: 'x'.repeat(dataSize) },
    },
  };
}

function createCache(queries: TestPersistedQuery[]): TestPersistedCache {
  return {
    timestamp: Date.now(),
    buster: 'v1.2.0',
    clientState: {
      mutations: [],
      queries,
    },
  };
}

describe('provideTanstackQuery', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    await expect(captures.storage?.getItem('cache-key')).resolves.toBeNull();
    await expect(captures.storage?.setItem('cache-key', 'value')).resolves.toBeUndefined();
    await expect(captures.storage?.removeItem('cache-key')).resolves.toBeUndefined();
  });

  it('prunes the oldest queries until the cache fits', async () => {
    const queries = [createQuery(100, 100), createQuery(200, 100), createQuery(300, 100)];
    const cache = createCache(queries);
    const smallestCache = createCache([queries[2]]);
    const maximumSize = JSON.stringify(smallestCache).length;

    localStorage.setItem('cache', 'previous-cache');

    const originalSetItem = Storage.prototype.setItem;

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'cache' && value.length > maximumSize) {
        throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
      }

      originalSetItem.call(this, key, value);
    });

    await captures.storage?.setItem('cache', JSON.stringify(cache));

    const persisted = JSON.parse(localStorage.getItem('cache')!) as TestPersistedCache;

    expect(persisted.clientState.queries).toHaveLength(1);
    expect(persisted.clientState.queries[0].state.dataUpdatedAt).toBe(300);
  });

  it('preserves the existing cache when even an empty query cache cannot fit', async () => {
    localStorage.setItem('cache', 'previous-cache');

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
    });

    await captures.storage?.setItem('cache', JSON.stringify(createCache([createQuery(100)])));

    expect(localStorage.getItem('cache')).toBe('previous-cache');
  });

  it.each([new Error('Storage unavailable'), new DOMException('Storage blocked', 'SecurityError')])(
    'does not prune the cache for non-quota errors',
    async (error) => {
      localStorage.setItem('cache', 'previous-cache');

      const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw error;
      });

      await captures.storage?.setItem('cache', JSON.stringify(createCache([createQuery(100)])));

      expect(setItem).toHaveBeenCalledOnce();
      expect(localStorage.getItem('cache')).toBe('previous-cache');
    },
  );

  it('stops pruning when a retry fails for a non-quota reason', async () => {
    localStorage.setItem('cache', 'previous-cache');

    const originalSetItem = Storage.prototype.setItem;
    let attempts = 0;

    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'cache') {
        attempts++;

        if (attempts === 1) {
          throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
        }

        throw new Error('Storage unavailable');
      }

      originalSetItem.call(this, key, value);
    });

    await captures.storage?.setItem('cache', JSON.stringify(createCache([createQuery(100)])));

    expect(setItem).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem('cache')).toBe('previous-cache');
  });

  it.each(['{', '{}', '{"clientState":{}}', '{"clientState":{"queries":[]}}'])(
    'does not retry when persisted cache data cannot be pruned',
    async (value) => {
      localStorage.setItem('cache', 'previous-cache');

      const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
      });

      await captures.storage?.setItem('cache', value);

      expect(setItem).toHaveBeenCalledOnce();
      expect(localStorage.getItem('cache')).toBe('previous-cache');
    },
  );
});
