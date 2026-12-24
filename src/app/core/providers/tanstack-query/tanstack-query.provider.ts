import { EnvironmentProviders } from '@angular/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { withPersistQueryClient } from '@tanstack/angular-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';

const MAX_CACHE_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CACHE_VERSION = 'v1.2.0'; // Bump when the structure of persisted query data changes.

const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Query caching continues in memory when browser storage is unavailable.
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch {
      // There is nothing else to remove when browser storage is unavailable.
    }
  },
};

// Do not filter persisted queries: forecasts for all locations, including device coordinates, and geocoding searches are retained for offline use.
const persister = createAsyncStoragePersister({ storage, key: 'cache' });

export function provideTanstackQuery(): EnvironmentProviders {
  return provideTanStackQuery(
    () => new QueryClient({ defaultOptions: { queries: { gcTime: MAX_CACHE_AGE_MS } } }),
    withPersistQueryClient(() => ({ persistOptions: { persister, maxAge: MAX_CACHE_AGE_MS, buster: CACHE_VERSION } })),
  );
}
