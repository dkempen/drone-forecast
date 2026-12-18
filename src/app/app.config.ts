import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { provideI10n } from './core/providers/i10n/i10n.provider';
import { provideI18n } from './core/providers/i18n/i18n.provider';
import { provideTanstackQuery } from './core/providers/tanstack-query/tanstack-query.provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    provideBrowserGlobalErrorListeners(),
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() }),
    provideTanstackQuery(),
    provideI18n(),
    provideI10n(),
  ],
};
