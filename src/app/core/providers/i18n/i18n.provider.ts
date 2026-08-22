import { HttpClient } from '@angular/common/http';
import { EnvironmentProviders, inject, Injectable } from '@angular/core';
import { provideTransloco, Translation, TranslocoLoader, TranslocoOptions } from '@jsverse/transloco';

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

export const translocoConfig: TranslocoOptions['config'] = {
  availableLangs: [Language.English, Language.Dutch],
  defaultLang: Language.English,
  fallbackLang: Language.English,
  missingHandler: { useFallbackTranslation: true },
  reRenderOnLangChange: true,
  prodMode: true,
};

const translocoOptions: TranslocoOptions = { loader: TranslocoHttpLoader, config: translocoConfig };

export function provideI18n(): EnvironmentProviders[] {
  return provideTransloco(translocoOptions);
}
