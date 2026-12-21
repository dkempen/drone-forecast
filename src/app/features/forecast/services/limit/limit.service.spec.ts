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
    settingsService.get((settings) => settings.forecasts).set([setting]);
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

  it('returns Good when a forecast setting is missing or hidden', () => {
    settingsService.get((settings) => settings.forecasts).set([]);

    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Good);

    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.None,
      show: false,
    });

    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Good);
  });

  it('returns Good when no limits are configured', () => {
    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.None,
      show: true,
    });

    expect(service.conclusionFor('windSpeed', 20)).toBe(Conclusion.Good);
  });

  it('returns Unknown for missing values when a setting is enabled', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Lower,
      show: true,
      fairLower: 3,
      poorLower: 1,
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

  it('evaluates lower limits', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Lower,
      show: true,
      fairLower: 3,
      poorLower: 1,
    });

    expect(service.conclusionFor('visibility', 0)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('visibility', 2)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('visibility', 3)).toBe(Conclusion.Good);
  });

  it('evaluates upper limits', () => {
    setForecastSetting({
      forecast: ForecastType.WindSpeed,
      setting: ForecastSettingType.Upper,
      show: true,
      fairUpper: 38,
      poorUpper: 42,
    });

    expect(service.conclusionFor('windSpeed', 43)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('windSpeed', 39)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('windSpeed', 38)).toBe(Conclusion.Good);
  });

  it('evaluates lower and upper limits together', () => {
    setForecastSetting({
      forecast: ForecastType.Temperature,
      setting: ForecastSettingType.LowerUpper,
      show: true,
      fairLower: 3,
      fairUpper: 35,
      poorLower: 0,
      poorUpper: 40,
    });

    expect(service.conclusionFor('temperature', -1)).toBe(Conclusion.Poor);
    expect(service.conclusionFor('temperature', 2)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('temperature', 20)).toBe(Conclusion.Good);
    expect(service.conclusionFor('temperature', 36)).toBe(Conclusion.Fair);
    expect(service.conclusionFor('temperature', 41)).toBe(Conclusion.Poor);
  });

  it('rounds measurements before evaluating limits', () => {
    setForecastSetting({
      forecast: ForecastType.Visibility,
      setting: ForecastSettingType.Upper,
      show: true,
      fairUpper: 10,
      poorUpper: 20,
    });

    expect(service.conclusionFor('visibility', 10.4)).toBe(Conclusion.Good);
    expect(service.conclusionFor('visibility', 10.5)).toBe(Conclusion.Fair);
  });

  it('uses the configured assessment altitude and supports an explicit altitude', () => {
    setForecastSetting({
      forecast: ForecastType.Temperature,
      setting: ForecastSettingType.Lower,
      show: true,
      poorLower: 0,
    });

    const altitude: AssessmentAltitude = 80;
    settingsService.get((settings) => settings.app.assessmentAltitude).set(altitude);

    const temperature = {
      at10m: -5,
      at80m: 5,
      at120m: -10,
    };

    expect(service.conclusionFor('temperature', temperature)).toBe(Conclusion.Good);
    expect(service.conclusionFor('temperature', temperature, 10)).toBe(Conclusion.Poor);
  });
});
