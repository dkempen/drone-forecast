import { effect, inject, Injectable, linkedSignal, signal, WritableSignal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Language } from '../../../../core/providers/i18n/i18n.provider';
import { defaultForecastSettings } from '../../models/forecast-settings';
import { Settings } from '../../models/settings';
import { settingsSectionSchemas } from '../../models/settings.schema';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly storageKey = 'settings';

  private readonly availableLanguages = Object.values(Language) as Language[];
  private readonly defaultLanguage = this.getDefaultLanguage();

  private readonly defaultSettings: Settings = {
    app: {
      language: this.defaultLanguage,
      animations: true,
      showSeconds: false,
      forecastDays: 7,
      assessmentAltitude: 10,
      showOtherAltitudeValues: false,
    },
    forecasts: defaultForecastSettings,
    drone: 'custom',
    location: { selected: null, favorites: [] },
  };

  private readonly translocoService = inject(TranslocoService);
  private readonly _settings = signal<Settings>(this.loadSettings());

  public readonly settings = this._settings.asReadonly();
  private readonly language = this.get((settings) => settings.app.language);

  constructor() {
    effect(() => this.saveSettings(this.settings()));
    effect(() => {
      const language = this.language();

      this.translocoService.setActiveLang(language);
      document.documentElement.lang = language;
    });
  }

  public get<TValue>(selector: (settings: Settings) => TValue): WritableSignal<TValue> {
    const path = this.getPath(selector);
    const value = linkedSignal(() => this.readPath(this.settings(), path) as TValue);
    const originalAsReadonly = value.asReadonly.bind(value);
    const writable = value as WritableSignal<TValue>;

    writable.set = (next: TValue) => this._settings.update((current) => this.writePath(current, path, next));
    writable.update = (updater: (value: TValue) => TValue) => writable.set(updater(writable()));
    writable.asReadonly = originalAsReadonly;

    return writable;
  }

  private loadSettings(): Settings {
    let raw: unknown;

    try {
      const stored = localStorage.getItem(this.storageKey);

      if (!stored) {
        return structuredClone(this.defaultSettings);
      }

      raw = JSON.parse(stored);
    } catch {
      return structuredClone(this.defaultSettings);
    }

    if (!this.isObject(raw)) {
      return structuredClone(this.defaultSettings);
    }

    const app = settingsSectionSchemas.app.safeParse(raw['app']);
    const forecasts = settingsSectionSchemas.forecasts.safeParse(raw['forecasts']);
    const drone = settingsSectionSchemas.drone.safeParse(raw['drone']);
    const location = settingsSectionSchemas.location.safeParse(raw['location']);

    return {
      app: app.success ? { ...this.defaultSettings.app, ...app.data } : { ...this.defaultSettings.app },
      forecasts: forecasts.success ? forecasts.data : structuredClone(this.defaultSettings.forecasts),
      drone: drone.success ? drone.data : this.defaultSettings.drone,
      location: location.success ? location.data : { ...this.defaultSettings.location },
    };
  }

  private saveSettings(settings: Settings): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(settings));
    } catch {
      // Settings remain available in memory when browser storage is unavailable.
    }
  }

  private getPath<TValue>(selector: (settings: Settings) => TValue): readonly PropertyKey[] {
    const path: PropertyKey[] = [];
    const proxy = new Proxy({} as Record<PropertyKey, unknown>, {
      get: (_target, key) => {
        if (typeof key !== 'symbol') {
          path.push(key);
        }

        return proxy;
      },
    }) as unknown as Settings;

    selector(proxy);
    return path;
  }

  private readPath(root: unknown, path: readonly PropertyKey[]): unknown {
    let current: unknown = root;

    for (const key of path) {
      if (!this.isObject(current)) {
        return undefined;
      }

      current = current[key];
    }

    return current;
  }

  private writePath<TValue>(root: TValue, path: readonly PropertyKey[], value: unknown): TValue {
    if (path.length === 0) {
      return value as TValue;
    }

    const [key, ...rest] = path;
    const source = this.isObject(root) ? root : {};
    const clone: Record<PropertyKey, unknown> = structuredClone(source);

    if (rest.length === 0) {
      if (value === undefined) {
        delete clone[key];
      } else {
        clone[key] = value;
      }

      return clone as TValue;
    }

    clone[key] = this.writePath(clone[key] as TValue, rest, value);

    return clone as TValue;
  }

  private isObject(value: unknown): value is Record<PropertyKey, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  private getDefaultLanguage(): Language {
    const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];

    for (const language of browserLanguages) {
      const normalized = language.toLowerCase();
      const match = this.availableLanguages.find((candidate) => normalized.startsWith(candidate));

      if (match) {
        return match;
      }
    }

    return Language.English;
  }
}
