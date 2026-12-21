import { EnvironmentProviders } from '@angular/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { withPersistQueryClient } from '@tanstack/angular-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';

const MAX_CACHE_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CACHE_VERSION = 'v1.2.0'; // Bump when the structure of persisted query data changes.
const persister = createAsyncStoragePersister({ storage: localStorage, key: 'cache' });

export function provideTanstackQuery(): EnvironmentProviders {
  return provideTanStackQuery(
    () => new QueryClient({ defaultOptions: { queries: { gcTime: MAX_CACHE_AGE_MS } } }),
    withPersistQueryClient(() => ({ persistOptions: { persister, maxAge: MAX_CACHE_AGE_MS, buster: CACHE_VERSION } })),
  );
}
