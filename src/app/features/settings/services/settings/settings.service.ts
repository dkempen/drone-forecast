import { computed, effect, inject, Injectable, signal, Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Language } from '../../../../core/providers/i18n/i18n.provider';
import { AppSettings } from '../../models/app-settings';
import { DronePresetSelection } from '../../models/drone-settings';
import { ForecastSetting, ForecastSettingType, ForecastThresholds } from '../../models/forecast-settings';
import { createDefaultSettings, Settings } from '../../models/settings';
import { settingsSchema, StoredForecastSetting, storedSettingsSchema } from '../../models/settings.schema';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly storageKey = 'settings';

  private readonly availableLanguages = Object.values(Language) as Language[];
  private readonly defaultLanguage = this.getDefaultLanguage();
  private readonly defaultSettings = createDefaultSettings(this.defaultLanguage);

  private readonly translocoService = inject(TranslocoService);
  private readonly _settings = signal<Settings>(this.loadSettings());

  public readonly settings = this._settings.asReadonly();
  private readonly language = this.select((settings) => settings.app.language);

  constructor() {
    effect(() => this.saveSettings(this.settings()));

    effect(() => {
      const language = this.language();

      this.translocoService.setActiveLang(language);
      document.documentElement.lang = language;
    });
  }

  /**
   * Returns a read-only reactive selection from the settings object.
   */
  public select<TValue>(selector: (settings: Settings) => TValue): Signal<TValue> {
    return computed(() => selector(this.settings()));
  }

  /**
   * Updates the complete settings object.
   */
  public updateSettings(updater: (settings: Settings) => Settings): void {
    this._settings.update(updater);
  }

  /**
   * Updates application settings without replacing unspecified properties.
   */
  public updateAppSettings(patch: Partial<AppSettings>): void {
    this.updateSettings((settings) => {
      const changed = (Object.keys(patch) as (keyof AppSettings)[]).some(
        (key) => !this.valuesEqual(settings.app[key], patch[key]),
      );

      if (!changed) {
        return settings;
      }

      return {
        ...settings,
        app: { ...settings.app, ...patch },
      };
    });
  }

  /**
   * Updates forecast settings.
   */
  public updateForecasts(updater: (forecasts: ForecastSetting[]) => ForecastSetting[]): void {
    this.updateSettings((settings) => {
      const forecasts = updater(settings.forecasts);

      return forecasts === settings.forecasts ? settings : { ...settings, forecasts };
    });
  }

  /**
   * Updates location settings without replacing unspecified properties.
   */
  public updateLocationSettings(patch: Partial<Settings['location']>): void {
    this.updateSettings((settings) => {
      const location = { ...settings.location, ...patch };

      if (this.valuesEqual(location, settings.location)) {
        return settings;
      }

      return { ...settings, location };
    });
  }

  /**
   * Changes the selected drone preset.
   */
  public updateDrone(drone: DronePresetSelection): void {
    this.updateSettings((settings) => (settings.drone === drone ? settings : { ...settings, drone }));
  }

  /**
   * Loads stored settings over the current defaults.
   *
   * Missing properties always inherit defaults.
   */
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

    const settings = structuredClone(this.defaultSettings);

    const parsed = storedSettingsSchema.shape.app.safeParse(raw['app']);

    if (parsed.success && parsed.data) {
      settings.app = { ...settings.app, ...parsed.data };
    }

    const forecasts = storedSettingsSchema.shape.forecasts.safeParse(raw['forecasts']);

    if (forecasts.success && forecasts.data) {
      settings.forecasts = this.mergeForecasts(forecasts.data, settings.forecasts);
    }

    const drone = storedSettingsSchema.shape.drone.safeParse(raw['drone']);

    if (drone.success && drone.data !== undefined) {
      settings.drone = drone.data;
    }

    const location = storedSettingsSchema.shape.location.safeParse(raw['location']);

    if (location.success && location.data) {
      settings.location = { ...settings.location, ...location.data };
    }

    const validated = settingsSchema.safeParse(settings);

    return validated.success ? validated.data : structuredClone(this.defaultSettings);
  }

  /**
   * Merges stored forecasts with the current defaults.
   *
   * Stored order is preserved. Forecasts missing from storage are appended
   * in their current default order, including newly introduced forecast types.
   */
  private mergeForecasts(stored: StoredForecastSetting[], defaults: ForecastSetting[]): ForecastSetting[] {
    const defaultsByType = new Map(defaults.map((forecast) => [forecast.forecast, forecast] as const));

    const used = new Set<ForecastSetting['forecast']>();

    const forecasts = stored.flatMap((override) => {
      const defaultSetting = defaultsByType.get(override.forecast);

      // Ignore stored forecast types no longer supported by the current application.
      if (!defaultSetting) {
        return [];
      }

      used.add(override.forecast);

      return [this.applyForecastOverride(defaultSetting, override)];
    });

    // Add defaults for forecast types absent from stored settings.
    forecasts.push(
      ...defaults.filter((forecast) => !used.has(forecast.forecast)).map((forecast) => structuredClone(forecast)),
    );

    return forecasts;
  }

  /**
   * Applies one forecast's stored properties to its defaults.
   *
   * Threshold overrides are merged per value so unspecified values retain
   * their current defaults.
   */
  private applyForecastOverride(defaultSetting: ForecastSetting, override: StoredForecastSetting): ForecastSetting {
    const merged: Record<string, unknown> = { ...defaultSetting };

    for (const [key, value] of Object.entries(override)) {
      if (key === 'forecast') {
        continue;
      }

      if (key === 'thresholds' && this.isObject(value)) {
        const defaultThresholds = this.isObject(merged[key]) ? (merged[key] as unknown as ForecastThresholds) : {};

        merged[key] = this.applyThresholdOverride(
          defaultThresholds,
          value as NonNullable<StoredForecastSetting['thresholds']>,
        );

        continue;
      }

      if (value === null) {
        delete merged[key];
      } else {
        merged[key] = value;
      }
    }

    return merged as unknown as ForecastSetting;
  }

  /**
   * Merges individual stored threshold overrides into the defaults.
   *
   * null explicitly removes a threshold. Values not present in the override
   * remain unchanged.
   */
  private applyThresholdOverride(
    defaultThresholds: ForecastThresholds,
    overrides: NonNullable<StoredForecastSetting['thresholds']>,
  ): ForecastThresholds {
    const thresholds: ForecastThresholds = {
      ...(defaultThresholds.lower ? { lower: { ...defaultThresholds.lower } } : {}),
      ...(defaultThresholds.upper ? { upper: { ...defaultThresholds.upper } } : {}),
    };

    for (const direction of ['lower', 'upper'] as const) {
      const overrideValues = overrides[direction];

      if (!overrideValues) {
        continue;
      }

      const values = { ...(thresholds[direction] ?? {}) };

      for (const level of ['fair', 'poor'] as const) {
        if (!Object.prototype.hasOwnProperty.call(overrideValues, level)) {
          continue;
        }

        const value = overrideValues[level];

        if (value === null) {
          delete values[level];
        } else if (value !== undefined) {
          values[level] = value;
        }
      }

      if (Object.keys(values).length > 0) {
        thresholds[direction] = values;
      } else {
        delete thresholds[direction];
      }
    }

    return thresholds;
  }

  /**
   * Creates the sparse representation for local storage.
   *
   * Every forecast remains in the array to preserve its position.
   * Only properties differing from the current defaults are stored.
   */
  private createStoredSettings(settings: Settings): Record<string, unknown> {
    const stored: Record<string, unknown> = {};

    // Application settings.
    const app: Partial<AppSettings> = {};

    for (const key of Object.keys(settings.app) as (keyof AppSettings)[]) {
      const value = settings.app[key];

      if (!this.valuesEqual(value, this.defaultSettings.app[key])) {
        Object.assign(app, { [key]: value });
      }
    }

    if (Object.keys(app).length > 0) {
      stored['app'] = app;
    }

    // Forecasts: preserve order and only store customized properties.
    const defaultForecasts = new Map(
      this.defaultSettings.forecasts.map((forecast) => [forecast.forecast, forecast] as const),
    );

    stored['forecasts'] = settings.forecasts.map((current) => {
      const defaultSetting = defaultForecasts.get(current.forecast);
      const override: Record<string, unknown> = { forecast: current.forecast };

      const keys = new Set([...Object.keys(defaultSetting ?? {}), ...Object.keys(current)]);

      for (const key of keys) {
        if (key === 'forecast') {
          continue;
        }

        if (
          key === 'thresholds' &&
          defaultSetting?.setting === ForecastSettingType.Thresholds &&
          current.setting === ForecastSettingType.Thresholds
        ) {
          const thresholds = this.createStoredThresholds(defaultSetting.thresholds, current.thresholds);

          if (thresholds) {
            override[key] = thresholds;
          }

          continue;
        }

        const defaultValue = defaultSetting ? (defaultSetting as unknown as Record<string, unknown>)[key] : undefined;

        const currentValue = (current as unknown as Record<string, unknown>)[key];

        if (this.valuesEqual(defaultValue, currentValue)) {
          continue;
        }

        // Preserve deletion of optional properties that exist in the defaults.
        override[key] = currentValue === undefined ? null : currentValue;
      }

      return override;
    });

    if (settings.drone !== this.defaultSettings.drone) {
      stored['drone'] = settings.drone;
    }

    // Location settings.
    const location: Record<string, unknown> = {};

    if (settings.location.selected !== null) {
      location['selected'] = settings.location.selected;
    }

    if (settings.location.favorites.length > 0) {
      location['favorites'] = settings.location.favorites;
    }

    if (settings.location.useDevice) {
      location['useDevice'] = true;
    }

    if (Object.keys(location).length > 0) {
      stored['location'] = location;
    }

    return stored;
  }

  /**
   * Returns only threshold values that differ from their defaults.
   *
   * null explicitly removes a default value when the user clears it.
   */
  private createStoredThresholds(
    defaults: ForecastThresholds,
    current: ForecastThresholds,
  ): Record<string, Record<string, number | null>> | undefined {
    const overrides: Record<string, Record<string, number | null>> = {};

    for (const direction of ['lower', 'upper'] as const) {
      const values: Record<string, number | null> = {};

      for (const level of ['fair', 'poor'] as const) {
        const defaultValue = defaults[direction]?.[level];
        const currentValue = current[direction]?.[level];

        if (!this.valuesEqual(defaultValue, currentValue)) {
          values[level] = currentValue ?? null;
        }
      }

      if (Object.keys(values).length > 0) {
        overrides[direction] = values;
      }
    }

    return Object.keys(overrides).length > 0 ? overrides : undefined;
  }

  private saveSettings(settings: Settings): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.createStoredSettings(settings)));
    } catch {
      // Settings remain available in memory when browser storage is unavailable.
    }
  }

  private valuesEqual(first: unknown, second: unknown): boolean {
    return JSON.stringify(first) === JSON.stringify(second);
  }

  private isObject(value: unknown): value is Record<string, unknown> {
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
