import { registerLocaleData } from '@angular/common';
import localeNl from '@angular/common/locales/nl';
import { EnvironmentProviders } from '@angular/core';
import { provideTranslocoLocale, TranslocoLocaleConfig } from '@jsverse/transloco-locale';
import { Language } from '../i18n/i18n.provider';

registerLocaleData(localeNl);

export enum Locale {
  UnitedStates = 'US',
  Netherlands = 'NL',
}

const localeConfig: TranslocoLocaleConfig = {
  langToLocaleMapping: {
    [Language.English]: `${Language.English}-${Locale.UnitedStates}`,
    [Language.Dutch]: `${Language.Dutch}-${Locale.Netherlands}`,
  },
};

export function provideI10n(): EnvironmentProviders[] {
  return provideTranslocoLocale(localeConfig);
}
