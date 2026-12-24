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
    settingsService.updateForecasts(() => [
      {
        forecast: ForecastType.Visibility,
        setting: ForecastSettingType.Thresholds,
        show: true,
        thresholds: {
          lower: { fair: 3, poor: 1 },
        },
      },
      {
        forecast: ForecastType.WindSpeed,
        setting: ForecastSettingType.Thresholds,
        show: false,
        thresholds: {
          upper: { fair: 38, poor: 42 },
        },
      },
    ]);

    expect(service.cards().map((card) => card.type)).toEqual([ForecastType.Visibility, ForecastType.WindSpeed]);

    expect(service.cards()[1].setting?.show).toBe(false);
  });

  it('ignores settings without a matching forecast card', () => {
    settingsService.updateForecasts(() => [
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
