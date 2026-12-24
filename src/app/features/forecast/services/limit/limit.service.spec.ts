import { TestBed } from '@angular/core/testing';

import { AssessmentAltitude } from '../../../settings/models/app-settings';
import { ForecastSetting, ForecastSettingType } from '../../../settings/models/forecast-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, ForecastType } from '../../models/forecast';
import { WeatherCode } from '../../models/weather';
import { LimitService } from './limit.service';

describe('LimitService', () => {
  let service: LimitService;
  let settingsService: SettingsService;

  const setForecastSetting = (setting: ForecastSetting): void => {
    settingsService.updateForecasts(() => [setting]);
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});

    service = TestBed.inject(LimitService);
    settingsService = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns Unknown when a forecast setting is missing or hidden', () => {
    settingsService.updateForecasts(() => []);

    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Unknown);

    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.None,
      show: false,
    });

    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Unknown);
  });

  it('returns Good when no limits are configured', () => {
    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {},
    });

    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Good);
  });

  it('returns Unknown for missing values when a setting is enabled', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        lower: { fair: 3, poor: 1 },
      },
    });

    expect(service.conclusionFor('visibility', null)).toBe(Conclusion.Unknown);
    expect(service.conclusionFor('visibility', undefined)).toBe(Conclusion.Unknown);
  });

  it('evaluates weather conditions as Good, Fair, or Poor', () => {
    setForecastSetting({
      forecast: ForecastType.Conditions,
      setting: ForecastSettingType.Conditions,
      show: true,
      fair: [WeatherCode.RainSlight],
      poor: [WeatherCode.Thunderstorm],
    });

    expect(service.conclusionFor('weatherCode', WeatherCode.ClearSky)).toBe(Conclusion.Good);
    expect(service.conclusionFor('weatherCode', WeatherCode.RainSlight)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('weatherCode', WeatherCode.Thunderstorm)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('weatherCode', 999)).toBe(Conclusion.Unknown);
  });

  it('evaluates night-time conditions and handles invalid sun values', () => {
    setForecastSetting({
      forecast: ForecastType.Sun,
      setting: ForecastSettingType.Sun,
      show: true,
      night: Conclusion.Poor,
    });

    expect(service.conclusionFor('sun', { isDay: true })).toBe(Conclusion.Good);
    expect(service.conclusionFor('sun', { isDay: false })).toBe(Conclusion.Poor);
    expect(service.conclusionFor('sun', { isDay: null })).toBe(Conclusion.Unknown);
    expect(service.conclusionFor('sun', {})).toBe(Conclusion.Unknown);
  });

  it('maps every forecast key to its setting type', () => {
    setForecastSetting({ forecast: ForecastType.Conditions, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('weatherCode', WeatherCode.ClearSky)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.Sun, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('sun', { isDay: false })).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.Temperature, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('temperature', 20)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.Precipitation, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('precipitation', 20)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.WindSpeed, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.WindGusts, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('windGusts', 20)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.WindDirection, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('windDirection', 20)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.CloudCover, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('cloudCover', 20)).toBe(Conclusion.Good);

    setForecastSetting({ forecast: ForecastType.Visibility, setting: ForecastSettingType.None, show: true });
    expect(service.conclusionFor('visibility', 20)).toBe(Conclusion.Good);
  });

  it('evaluates lower thresholds', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        lower: { fair: 3, poor: 1 },
      },
    });

    expect(service.conclusionFor('visibility', 0)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('visibility', 2)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('visibility', 3)).toBe(Conclusion.Good);
  });

  it('evaluates upper thresholds', () => {
    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        upper: { fair: 38, poor: 42 },
      },
    });

    expect(service.conclusionFor('windSpeed', 43)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('windSpeed', 39)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('windSpeed', 38)).toBe(Conclusion.Good);
  });

  it('evaluates lower and upper thresholds together', () => {
    setForecastSetting({
      forecast: ForecastType.Temperature,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        lower: { fair: 3, poor: 0 },
        upper: { fair: 35, poor: 40 },
      },
    });

    expect(service.conclusionFor('temperature', -1)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('temperature', 2)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('temperature', 20)).toBe(Conclusion.Good);
    expect(service.conclusionFor('temperature', 36)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('temperature', 41)).toBe(Conclusion.Poor);
  });

  it('rounds measurements before evaluating thresholds', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        upper: { fair: 10, poor: 20 },
      },
    });

    expect(service.conclusionFor('visibility', 10.4)).toBe(Conclusion.Good);
    expect(service.conclusionFor('visibility', 10.5)).toBe(Conclusion.Fair);
  });

  it('returns Unknown for height values missing at the selected altitude', () => {
    setForecastSetting({
      forecast: ForecastType.Temperature,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        lower: { poor: 0 },
      },
    });

    expect(service.conclusionFor('temperature', { at2m: 20, at80m: null, at120m: 90 }, 80)).toBe(Conclusion.Unknown);
    expect(service.conclusionFor('temperature', '20')).toBe(Conclusion.Unknown);
  });

  it('supports thresholds without optional values', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        lower: {},
      },
    });

    expect(service.conclusionFor('visibility', 0)).toBe(Conclusion.Good);

    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        upper: {},
      },
    });

    expect(service.conclusionFor('windSpeed', 100)).toBe(Conclusion.Good);

    setForecastSetting({
      forecast: ForecastType.Temperature,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {},
    });

    expect(service.conclusionFor('temperature', 20)).toBe(Conclusion.Good);
  });

  it('uses the configured assessment altitude and supports an explicit altitude', () => {
    setForecastSetting({
      forecast: ForecastType.Temperature,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        lower: { poor: 0 },
      },
    });

    const altitude: AssessmentAltitude = 80;
    settingsService.updateAppSettings({ assessmentAltitude: altitude });

    const temperature = {
      at2m: -5,
      at80m: 5,
      at120m: -10,
    };

    expect(service.conclusionFor('temperature', temperature)).toBe(Conclusion.Good);
    expect(service.conclusionFor('temperature', temperature, 10)).toBe(Conclusion.Poor);
  });

  it('uses the available 10m gust measurement regardless of assessment altitude', () => {
    setForecastSetting({
      forecast: ForecastType.WindGusts,
      setting: ForecastSettingType.Thresholds,
      show: true,
      thresholds: {
        upper: { fair: 38, poor: 42 },
      },
    });

    settingsService.updateAppSettings({ assessmentAltitude: 80 });

    expect(service.conclusionFor('windGusts', 40)).toBe(Conclusion.Fair);

    settingsService.updateAppSettings({ assessmentAltitude: 120 });

    expect(service.conclusionFor('windGusts', 40)).toBe(Conclusion.Fair);
  });
});
