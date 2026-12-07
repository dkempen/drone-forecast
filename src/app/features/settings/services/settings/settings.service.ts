import { effect, inject, Injectable, linkedSignal, signal, WritableSignal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Language } from '../../../../core/providers/i18n/i18n.provider';
import { defaultForecastSettings } from '../../models/forecast-settings';
import { Settings } from '../../models/settings';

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
    effect(() => localStorage.setItem(this.storageKey, JSON.stringify(this.settings())));
    effect(() => this.translocoService.setActiveLang(this.language()));
    effect(() => (document.documentElement.lang = this.translocoService.getActiveLang()));
  }

  public get<TValue>(selector: (settings: Settings) => TValue): WritableSignal<TValue> {
    const path = this.getPath(selector);
    const value = linkedSignal(() => this.readPath(this.settings(), path) as TValue);
    const writable = value as WritableSignal<TValue>;

    writable.set = (next: TValue) => this._settings.update((current) => this.writePath(current, path, next));
    writable.update = (updater: (value: TValue) => TValue) => writable.set(updater(writable()));
    writable.asReadonly = () => value.asReadonly();

    return writable;
  }

  private loadSettings(): Settings {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return this.defaultSettings;
    }

    try {
      return this.mergeWithDefaults(this.defaultSettings, JSON.parse(raw));
    } catch {
      return this.defaultSettings;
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

    // Clone each level so the root signal always receives a new object reference.
    clone[key] = this.writePath(clone[key] as TValue, rest, value);
    return clone as TValue;
  }

  private mergeWithDefaults<TValue>(defaults: TValue, value: unknown): TValue {
    if (this.isObject(defaults)) {
      const source = this.isObject(value) ? value : {};
      const result: Record<PropertyKey, unknown> = {};

      for (const key of Object.keys(defaults)) {
        result[key] = this.mergeWithDefaults(defaults[key], source[key]);
      }

      return result as TValue;
    }

    if (typeof defaults === 'string') return typeof value === 'string' ? (value as TValue) : defaults;
    if (typeof defaults === 'boolean') return typeof value === 'boolean' ? (value as TValue) : defaults;
    if (typeof defaults === 'number') return typeof value === 'number' ? (value as TValue) : defaults;
    return value === undefined ? defaults : (value as TValue);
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
