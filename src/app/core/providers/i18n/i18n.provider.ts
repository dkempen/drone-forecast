import { HttpClient } from '@angular/common/http';
import { EnvironmentProviders, inject, Injectable, isDevMode } from '@angular/core';
import { provideTransloco, Translation, TranslocoLoader, TranslocoOptions } from '@jsverse/transloco';
import { GetLangParams, PersistLangConfig, provideTranslocoPersistLang } from '@jsverse/transloco-persist-lang';

@Injectable({ providedIn: 'root' })
class TranslocoHttpLoader implements TranslocoLoader {
  private readonly httpClient = inject(HttpClient);

  public getTranslation(language: string) {
    return this.httpClient.get<Translation>(`i18n/${language}.json`);
  }
}

export enum Language {
  English = 'en',
  Dutch = 'nl',
}

const config: TranslocoOptions['config'] = {
  availableLangs: [Language.English, Language.Dutch],
  defaultLang: Language.English,
  fallbackLang: Language.English,
  missingHandler: { useFallbackTranslation: true },
  reRenderOnLangChange: true,
  prodMode: !isDevMode(),
};

function getLangFn(langs: GetLangParams) {
  return langs.cachedLang ?? langs.browserLang ?? langs.defaultLang;
}

const transloco: TranslocoOptions = { loader: TranslocoHttpLoader, config };

const persistLanguage: PersistLangConfig & { storage: { useValue: Storage } } = {
  getLangFn,
  storage: { useValue: localStorage },
};

export function provideI18n(): (EnvironmentProviders | EnvironmentProviders[])[] {
  return [provideTransloco(transloco), provideTranslocoPersistLang(persistLanguage)];
}
