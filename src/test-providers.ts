import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import {
  FunctionalTranspiler,
  Translation,
  TranslocoLoader,
  provideTransloco,
  provideTranslocoTranspiler,
} from '@jsverse/transloco';
import {
  TRANSLOCO_DATE_TRANSFORMER,
  TRANSLOCO_LOCALE_CONFIG,
  TRANSLOCO_LOCALE_CURRENCY_MAPPING,
  TRANSLOCO_LOCALE_DEFAULT_CURRENCY,
  TRANSLOCO_LOCALE_DEFAULT_LOCALE,
  TRANSLOCO_LOCALE_LANG_MAPPING,
  TRANSLOCO_NUMBER_TRANSFORMER,
} from '@jsverse/transloco-locale';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { Observable, of } from 'rxjs';
import { translocoConfig } from './app/core/providers/i18n/i18n.provider';
import en from './assets/i18n/en.json';
import nl from './assets/i18n/nl.json';

class TestTranslocoLoader implements TranslocoLoader {
  getTranslation(language: string): Observable<Translation> {
    switch (language) {
      case 'nl':
        return of(nl);
      case 'en':
      default:
        return of(en);
    }
  }
}

const providers = [
  provideRouter([]),
  provideHttpClient(),
  provideTanStackQuery(() => new QueryClient()),
  provideTransloco({ loader: TestTranslocoLoader, config: translocoConfig }),
  { provide: TRANSLOCO_LOCALE_LANG_MAPPING, useValue: {} },
  { provide: TRANSLOCO_LOCALE_DEFAULT_LOCALE, useValue: { en: 'en-US' } },
  { provide: TRANSLOCO_LOCALE_DEFAULT_CURRENCY, useValue: {} },
  { provide: TRANSLOCO_LOCALE_CURRENCY_MAPPING, useValue: {} },
  { provide: TRANSLOCO_LOCALE_CONFIG, useValue: {} },
  { provide: TRANSLOCO_NUMBER_TRANSFORMER, useValue: {} },
  { provide: TRANSLOCO_DATE_TRANSFORMER, useValue: {} },
  provideTranslocoTranspiler(FunctionalTranspiler),
];

export default providers;
