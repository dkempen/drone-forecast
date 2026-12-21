import { TestBed } from '@angular/core/testing';

import { ForecastSettingType } from '../../../settings/models/forecast-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastType } from '../../models/forecast';
import { CardService } from './card.service';

describe('CardService', () => {
  let service: CardService;
  let settingsService: SettingsService;

  beforeEach(() => {
    localStorage.removeItem('settings');
    TestBed.configureTestingModule({});

    service = TestBed.inject(CardService);
    settingsService = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('maps configured forecast settings to cards in their configured order', () => {
    expect(service.cards().map((card) => card.type)).toEqual([
      ForecastType.Conditions,
      ForecastType.Sun,
      ForecastType.Temperature,
      ForecastType.Precipitation,
      ForecastType.WindSpeed,
      ForecastType.WindGusts,
      ForecastType.WindDirection,
      ForecastType.CloudCover,
      ForecastType.Visibility,
    ]);

    expect(service.cards()[0].setting?.setting).toBe(ForecastSettingType.Conditions);
    expect(service.cards()[0].property).toBe('weatherCode');
    expect(service.cards()[2].property).toBe('temperature');
  });

  it('updates cards when forecast settings change', () => {
    settingsService
      .get((settings) => settings.forecasts)
      .set([
        {
          forecast: ForecastType.Visibility,
          setting: ForecastSettingType.Lower,
          show: true,
          fairLower: 3,
          poorLower: 1,
        },
        {
          forecast: ForecastType.WindSpeed,
          setting: ForecastSettingType.Upper,
          show: false,
          fairUpper: 38,
          poorUpper: 42,
        },
      ]);

    expect(service.cards().map((card) => card.type)).toEqual([ForecastType.Visibility, ForecastType.WindSpeed]);

    expect(service.cards()[1].setting?.show).toBe(false);
  });

  it('ignores settings without a matching forecast card', () => {
    settingsService
      .get((settings) => settings.forecasts)
      .set([
        {
          forecast: ForecastType.WindSpeed,
          setting: ForecastSettingType.None,
          show: true,
        },
        {
          forecast: 'unsupported' as ForecastType,
          setting: ForecastSettingType.None,
          show: true,
        },
      ]);

    expect(service.cards().map((card) => card.type)).toEqual([ForecastType.WindSpeed]);
  });
});
