import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Conclusion, Forecasts } from '../../models/forecast';
import { Weather, WeatherCode } from '../../models/weather';
import { LimitService } from '../limit/limit.service';
import { TimeService } from '../time/time.service';
import { WeatherService } from '../weather/weather.service';
import { ForecastService } from './forecast.service';

describe('ForecastService', () => {
  let service: ForecastService;
  let weather: ReturnType<typeof signal<Weather | null>>;
  let time: ReturnType<typeof signal<Date>>;

  const firstTime = new Date(2026, 5, 15, 10);
  const secondTime = new Date(2026, 5, 15, 11);
  const sunrise = new Date(2026, 5, 15, 5);
  const sunset = new Date(2026, 5, 15, 22);

  const createWeather = (): Weather => ({
    time: [firstTime, secondTime],
    weatherCode: [WeatherCode.ClearSky, WeatherCode.Thunderstorm],
    sun: {
      isDay: [true, true],
      rise: [sunrise],
      set: [sunset],
    },
    temperature: {
      at10m: [18, 19],
      at80m: [15, 16],
      at120m: [13, 14],
    },
    precipitation: [0, 20],
    windSpeed: {
      at10m: [10, 15],
      at80m: [20, 25],
      at120m: [25, 30],
    },
    windDirection: {
      at10m: [180, 190],
      at80m: [200, 210],
      at120m: [220, 230],
    },
    windGusts: [20, 30],
    cloudCover: [10, 80],
    visibility: [20, 10],
  });

  beforeEach(() => {
    weather = signal<Weather | null>(createWeather());
    time = signal(firstTime);

    const limitService = {
      conclusionFor: vi.fn((key: keyof Forecasts, value: unknown): Conclusion =>
        key === 'weatherCode' && value === WeatherCode.Thunderstorm ? Conclusion.Poor : Conclusion.Good,
      ),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: WeatherService, useValue: { weather: { value: weather } } },
        { provide: TimeService, useValue: { time } },
        { provide: LimitService, useValue: limitService },
      ],
    });

    service = TestBed.inject(ForecastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('maps weather values into hourly forecasts', () => {
    const forecasts = service.hourlyForecasts();
    const first = forecasts?.[firstTime.toISOString()];

    expect(Object.keys(forecasts ?? {})).toHaveLength(2);
    expect(first?.weatherCode.value).toBe(WeatherCode.ClearSky);
    expect(first?.temperature.value).toEqual({
      at10m: 18,
      at80m: 15,
      at120m: 13,
    });
    expect(first?.windSpeed.value).toEqual({
      at10m: 10,
      at80m: 20,
      at120m: 25,
    });
    expect(first?.sun.value).toEqual({
      isDay: true,
      rise: sunrise,
      set: sunset,
    });
  });

  it('uses the selected time to expose the current forecast and conclusion', () => {
    expect(service.forecasts()?.weatherCode.value).toBe(WeatherCode.ClearSky);
    expect(service.conclusion()).toBe(Conclusion.Good);

    time.set(secondTime);

    expect(service.forecasts()?.weatherCode.value).toBe(WeatherCode.Thunderstorm);
    expect(service.conclusion()).toBe(Conclusion.Poor);
  });

  it('aggregates hourly conclusions using the worst known result', () => {
    expect(service.hourlyConclusions()).toEqual({
      [firstTime.toISOString()]: Conclusion.Good,
      [secondTime.toISOString()]: Conclusion.Poor,
    });
  });

  it('returns unknown and empty forecasts when weather data is unavailable', () => {
    weather.set(null);

    expect(service.hourlyForecasts()).toBeNull();
    expect(service.hourlyConclusions()).toBeNull();
    expect(service.forecasts()).toBeUndefined();
    expect(service.conclusion()).toBe(Conclusion.Unknown);
  });
});
