import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import { Language, provideI18n } from '../../../../core/providers/i18n/i18n.provider';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastLocation } from '../../../forecast/models/location';
import { WeatherCode } from '../../../forecast/models/weather';
import { ForecastSettingType, defaultForecastSettings } from '../../models/forecast-settings';
import {
  settingsSchema,
  storedForecastSettingSchema,
  storedForecastsSchema,
  storedSettingsSchema,
} from '../../models/settings.schema';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('provides complete default settings', () => {
    expect(service.settings().forecasts).toEqual(defaultForecastSettings);
    expect(service.settings().drone).toBe('custom');
    expect(service.settings().location).toEqual({
      selected: null,
      favorites: [],
    });
    expect(service.settings().app.showOtherAltitudeValues).toBe(false);
  });

  it('provides the default temperature, wind speed and wind gust thresholds', () => {
    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature)).toMatchObject(
      {
        thresholds: {
          lower: { fair: -5, poor: -10 },
          upper: { fair: 35, poor: 40 },
        },
      },
    );

    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.WindSpeed)).toMatchObject({
      thresholds: {
        upper: { fair: 33, poor: 38 },
      },
    });

    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.WindGusts)).toMatchObject({
      thresholds: {
        upper: { fair: 33, poor: 38 },
      },
    });
  });

  it('stores every forecast identifier without unchanged default properties', () => {
    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted).toEqual({
      forecasts: defaultForecastSettings.map(({ forecast }) => ({ forecast })),
    });
  });

  it('does not store default application or location settings', () => {
    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.app).toBeUndefined();
    expect(persisted.drone).toBeUndefined();
    expect(persisted.location).toBeUndefined();
  });

  it('provides reactive read-only selections', () => {
    const animations = service.select((settings) => settings.app.animations);

    expect(animations()).toBe(true);

    service.updateAppSettings({ animations: false });

    expect(animations()).toBe(false);
    expect(service.settings().app.animations).toBe(false);
  });

  it('preserves unspecified application settings when applying a partial update', () => {
    const original = service.settings().app;

    service.updateAppSettings({ assessmentAltitude: 80 });

    expect(service.settings().app).toEqual({
      ...original,
      assessmentAltitude: 80,
    });
  });

  it('persists only non-default application settings', () => {
    service.updateAppSettings({ assessmentAltitude: 80 });
    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.app).toEqual({
      assessmentAltitude: 80,
    });
    expect(persisted.app.animations).toBeUndefined();
    expect(persisted.app.language).toBeUndefined();
  });

  it('removes application overrides when a setting is reset to its default', () => {
    service.updateAppSettings({ assessmentAltitude: 80 });
    TestBed.tick();

    service.updateAppSettings({ assessmentAltitude: 10 });
    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.app).toBeUndefined();
  });

  it('updates the document language when the application language changes', () => {
    service.updateAppSettings({ language: Language.Dutch });
    TestBed.tick();

    expect(document.documentElement.lang).toBe(Language.Dutch);
  });

  it('persists only customized threshold values', () => {
    service.updateForecasts((forecasts) =>
      forecasts.map((setting) => {
        if (setting.forecast !== ForecastType.Temperature || setting.setting !== ForecastSettingType.Thresholds) {
          return setting;
        }

        return {
          ...setting,
          thresholds: {
            ...setting.thresholds,
            lower: {
              ...setting.thresholds.lower,
              fair: -3,
            },
          },
        };
      }),
    );

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.forecasts).toEqual(
      defaultForecastSettings.map(({ forecast }) =>
        forecast === ForecastType.Temperature
          ? {
              forecast,
              thresholds: {
                lower: { fair: -3 },
              },
            }
          : { forecast },
      ),
    );
  });

  it('inherits unchanged threshold values from the current defaults', () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        forecasts: [
          {
            forecast: ForecastType.Temperature,
            thresholds: {
              lower: { fair: -3 },
            },
          },
        ],
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature)).toMatchObject(
      {
        thresholds: {
          lower: { fair: -3, poor: -10 },
          upper: { fair: 35, poor: 40 },
        },
      },
    );
  });

  it('persists cleared default threshold values and removes them when loading', () => {
    service.updateForecasts((forecasts) =>
      forecasts.map((setting) => {
        if (setting.forecast !== ForecastType.Temperature || setting.setting !== ForecastSettingType.Thresholds) {
          return setting;
        }

        const lower = { ...setting.thresholds.lower };
        delete lower.fair;

        return {
          ...setting,
          thresholds: {
            ...setting.thresholds,
            lower,
          },
        };
      }),
    );

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');
    const temperatureOverride = persisted.forecasts.find(
      (setting: { forecast: ForecastType }) => setting.forecast === ForecastType.Temperature,
    );

    expect(temperatureOverride).toEqual({
      forecast: ForecastType.Temperature,
      thresholds: {
        lower: { fair: null },
      },
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    const temperature = service.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature);

    expect(
      temperature?.setting === ForecastSettingType.Thresholds ? temperature.thresholds.lower : undefined,
    ).not.toHaveProperty('fair');
    expect(temperature).toMatchObject({
      thresholds: {
        lower: { poor: -10 },
        upper: { fair: 35, poor: 40 },
      },
    });
  });

  it('removes threshold overrides when values are reset to their defaults', () => {
    service.updateForecasts((forecasts) =>
      forecasts.map((setting) => {
        if (setting.forecast !== ForecastType.Temperature || setting.setting !== ForecastSettingType.Thresholds) {
          return setting;
        }

        return {
          ...setting,
          thresholds: {
            ...setting.thresholds,
            lower: {
              ...setting.thresholds.lower,
              fair: -3,
            },
          },
        };
      }),
    );

    TestBed.tick();

    service.updateForecasts((forecasts) =>
      forecasts.map((setting) => {
        if (setting.forecast !== ForecastType.Temperature || setting.setting !== ForecastSettingType.Thresholds) {
          return setting;
        }

        return {
          ...setting,
          thresholds: {
            ...setting.thresholds,
            lower: {
              ...setting.thresholds.lower,
              fair: -5,
            },
          },
        };
      }),
    );

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(
      persisted.forecasts.find((setting: { forecast: ForecastType }) => setting.forecast === ForecastType.Temperature),
    ).toEqual({
      forecast: ForecastType.Temperature,
    });
  });

  it('does not migrate old flat forecast thresholds', () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        forecasts: [
          {
            forecast: ForecastType.Temperature,
            setting: 'lowerUpper',
            fairLower: 5,
          },
        ],
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature)).toEqual(
      defaultForecastSettings.find((setting) => setting.forecast === ForecastType.Temperature),
    );
  });

  it('restores forecasts missing from stored settings using their defaults', () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        forecasts: [{ forecast: ForecastType.Visibility }, { forecast: ForecastType.Conditions }],
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().forecasts.map((setting) => setting.forecast)).toEqual([
      ForecastType.Visibility,
      ForecastType.Conditions,
      ForecastType.Sun,
      ForecastType.Temperature,
      ForecastType.Precipitation,
      ForecastType.WindSpeed,
      ForecastType.WindGusts,
      ForecastType.WindDirection,
      ForecastType.CloudCover,
    ]);

    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.Visibility)).toEqual(
      defaultForecastSettings.find((setting) => setting.forecast === ForecastType.Visibility),
    );
  });

  it('preserves the stored forecast order', () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        forecasts: [
          { forecast: ForecastType.Visibility },
          { forecast: ForecastType.Conditions },
          { forecast: ForecastType.WindSpeed },
        ],
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(
      service
        .settings()
        .forecasts.slice(0, 3)
        .map((setting) => setting.forecast),
    ).toEqual([ForecastType.Visibility, ForecastType.Conditions, ForecastType.WindSpeed]);
  });

  it('omits empty favorites and the default null location from storage', () => {
    service.updateLocationSettings({
      favorites: [],
      selected: null,
    });

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.location).toBeUndefined();
  });

  it('stores the selected location and favorites', () => {
    const location: ForecastLocation = {
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    };

    service.updateLocationSettings({
      selected: location,
      favorites: [location],
    });

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.location).toEqual({
      selected: location,
      favorites: [location],
    });
  });

  it('loads the current complete settings format and normalizes it automatically', () => {
    const original = structuredClone(service.settings());

    original.app.assessmentAltitude = 80;
    original.forecasts = original.forecasts.map((setting) => {
      if (setting.forecast !== ForecastType.Temperature || setting.setting !== ForecastSettingType.Thresholds) {
        return setting;
      }

      return {
        ...setting,
        thresholds: {
          ...setting.thresholds,
          lower: {
            ...setting.thresholds.lower,
            fair: -3,
          },
        },
      };
    });

    localStorage.setItem('settings', JSON.stringify(original));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().app.assessmentAltitude).toBe(80);

    expect(service.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature)).toMatchObject(
      {
        thresholds: {
          lower: { fair: -3, poor: -10 },
          upper: { fair: 35, poor: 40 },
        },
      },
    );

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.version).toBeUndefined();
    expect(persisted.app).toEqual({
      assessmentAltitude: 80,
    });

    expect(persisted.forecasts).toEqual(
      defaultForecastSettings.map(({ forecast }) =>
        forecast === ForecastType.Temperature
          ? {
              forecast,
              thresholds: {
                lower: { fair: -3 },
              },
            }
          : { forecast },
      ),
    );

    expect(persisted.location).toBeUndefined();
  });

  it('loads saved settings with missing application and location properties', () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        app: {
          language: Language.English,
          animations: true,
          showSeconds: false,
          forecastDays: 7,
          assessmentAltitude: 10,
        },
        forecasts: [],
        drone: 'custom',
        location: { selected: null, favorites: [] },
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().app.showOtherAltitudeValues).toBe(false);
    expect(service.settings().location).toEqual({
      selected: null,
      favorites: [],
    });
  });

  it('validates the complete default settings object', () => {
    expect(settingsSchema.safeParse(service.settings()).success).toBe(true);
  });

  it('rejects duplicate forecast settings', () => {
    const settings = structuredClone(service.settings());
    settings.forecasts.push(structuredClone(settings.forecasts[0]));

    const result = settingsSchema.safeParse(settings);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message.includes('Duplicate forecast setting'))).toBe(true);
    }
  });

  it('accepts sparse stored settings and nested threshold values', () => {
    expect(
      storedSettingsSchema.safeParse({
        app: { forecastDays: 7 },
        forecasts: [
          {
            forecast: ForecastType.Temperature,
            thresholds: {
              lower: { fair: -3 },
            },
          },
        ],
        location: { selected: null },
      }).success,
    ).toBe(true);

    expect(
      storedForecastSettingSchema.safeParse({
        forecast: ForecastType.Temperature,
        thresholds: {
          lower: { fair: -3 },
        },
      }).success,
    ).toBe(true);
  });

  it('accepts null threshold values as deletion markers', () => {
    expect(
      storedForecastSettingSchema.safeParse({
        forecast: ForecastType.Temperature,
        thresholds: {
          lower: { fair: null },
        },
      }).success,
    ).toBe(true);
  });

  it('rejects fractional stored threshold values', () => {
    expect(
      storedForecastSettingSchema.safeParse({
        forecast: ForecastType.Temperature,
        thresholds: {
          lower: { fair: -3.5 },
        },
      }).success,
    ).toBe(false);
  });

  it('rejects invalid forecast values and weather codes', () => {
    expect(
      storedForecastSettingSchema.safeParse({
        forecast: ForecastType.Conditions,
        fair: [WeatherCode.Fog],
        poor: [999],
      }).success,
    ).toBe(false);

    expect(
      storedForecastSettingSchema.safeParse({
        forecast: ForecastType.Conditions,
        fair: [61.5],
      }).success,
    ).toBe(false);
  });

  it('rejects duplicate stored forecasts', () => {
    const result = storedForecastsSchema.safeParse([
      { forecast: ForecastType.Temperature },
      { forecast: ForecastType.Temperature },
    ]);

    expect(result.success).toBe(false);
  });

  it('rejects invalid application settings, drone presets and locations', () => {
    expect(storedSettingsSchema.safeParse({ app: { forecastDays: 2 } }).success).toBe(false);
    expect(storedSettingsSchema.safeParse({ drone: 'Unknown drone' }).success).toBe(false);

    expect(
      storedSettingsSchema.safeParse({
        location: {
          selected: {
            id: 1,
            name: 'Invalid',
            country: 'Netherlands',
            latitude: 91,
            longitude: 4.9,
          },
        },
      }).success,
    ).toBe(false);
  });

  it('loads translations through the configured HTTP loader', async () => {
    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), ...provideI18n()],
    });

    const transloco = TestBed.inject(TranslocoService);
    const http = TestBed.inject(HttpTestingController);
    const translationPromise = firstValueFrom(transloco.load(Language.Dutch));

    const requests = http.match((request) => request.url.startsWith('i18n/'));
    const dutchRequest = requests.find((request) => request.request.url === 'i18n/nl.json');

    expect(dutchRequest).toBeDefined();

    requests.forEach((request) => request.flush({ title: 'Drone Forecast' }));

    await expect(translationPromise).resolves.toEqual([
      { lang: 'nl', translation: { title: 'Drone Forecast' } },
      { lang: 'en', translation: { title: 'Drone Forecast' } },
    ]);

    http.verify();
  });
});
