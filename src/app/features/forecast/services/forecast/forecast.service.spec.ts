import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Conclusion, Forecasts, HourlyConclusions } from '../../models/forecast';
import { Weather, WeatherCode } from '../../models/weather';
import { LimitService } from '../limit/limit.service';
import { TimeService } from '../time/time.service';
import { WeatherService } from '../weather/weather.service';
import { ForecastService } from './forecast.service';

describe('ForecastService', () => {
  let service: ForecastService;
  let weather: ReturnType<typeof signal<Weather | null>>;
  let time: ReturnType<typeof signal<Date>>;

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const firstTime = new Date(2026, 5, 15, 10);
  const secondTime = new Date(2026, 5, 15, 11);
  const sunrise = new Date(2026, 5, 15, 5);
  const sunset = new Date(2026, 5, 15, 22);

  const dateKey = (date: Date): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const getDateForDay = (dayNumber: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() + dayNumber);
    date.setHours(0, 0, 0, 0);
    return date;
  };

  const createWeather = (): Weather => ({
    timezone,
    time: [firstTime, secondTime],
    weatherCode: [WeatherCode.ClearSky, WeatherCode.Thunderstorm],
    sun: {
      isDay: [true, true],
      rise: [sunrise],
      set: [sunset],
    },
    temperature: {
      at2m: [18, 19],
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

  const getSummary = (conclusions: Conclusion[]): Conclusion =>
    (
      service as unknown as {
        getSummary: (values: Conclusion[]) => Conclusion;
      }
    ).getSummary(conclusions);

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
        {
          provide: TimeService,
          useValue: {
            time,
            dateKey,
            getDateForDay,
          },
        },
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
      at2m: 18,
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

  it('uses sunset to match daily data when sunrise is missing', () => {
    const forecast = createWeather();

    forecast.sun.rise = [null];

    weather.set(forecast);

    const sun = service.hourlyForecasts()?.[firstTime.toISOString()].sun.value;

    expect(sun).toEqual({
      isDay: true,
      rise: null,
      set: sunset,
    });
  });

  it('returns missing sunrise and sunset when the daily data belongs to another day', () => {
    const forecast = createWeather();
    const nextDaySunrise = new Date(sunrise);
    const nextDaySunset = new Date(sunset);

    nextDaySunrise.setDate(nextDaySunrise.getDate() + 1);
    nextDaySunset.setDate(nextDaySunset.getDate() + 1);

    forecast.sun.rise = [nextDaySunrise];
    forecast.sun.set = [nextDaySunset];

    weather.set(forecast);

    const sun = service.hourlyForecasts()?.[firstTime.toISOString()].sun.value;

    expect(sun).toEqual({
      isDay: true,
      rise: null,
      set: null,
    });
  });

  it('handles daily data with neither sunrise nor sunset', () => {
    const forecast = createWeather();

    forecast.sun.rise = [null];
    forecast.sun.set = [null];

    weather.set(forecast);

    const sun = service.hourlyForecasts()?.[firstTime.toISOString()].sun.value;

    expect(sun).toEqual({
      isDay: true,
      rise: null,
      set: null,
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

  it('returns only forecasts belonging to the requested day', () => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const hourly: HourlyConclusions = {
      [yesterday.toISOString()]: Conclusion.Fair,
      [today.toISOString()]: Conclusion.Good,
      [tomorrow.toISOString()]: Conclusion.Poor,
    };

    expect(service.getHourlyForDay(hourly, 0)).toEqual({
      [today.toISOString()]: Conclusion.Good,
    });

    expect(service.getHourlyForDay(hourly, 1)).toEqual({
      [tomorrow.toISOString()]: Conclusion.Poor,
    });
  });

  it('groups hourly conclusions into days in a single pass', () => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const hourly: HourlyConclusions = {
      [yesterday.toISOString()]: Conclusion.Fair,
      [today.toISOString()]: Conclusion.Good,
      [tomorrow.toISOString()]: Conclusion.Poor,
    };

    expect(service.getHourlyConclusionsByDay(hourly, 2)).toEqual([
      {
        [today.toISOString()]: Conclusion.Good,
      },
      {
        [tomorrow.toISOString()]: Conclusion.Poor,
      },
    ]);
  });

  it('returns empty groups when no forecast days are requested', () => {
    expect(service.getHourlyConclusionsByDay({}, 0)).toEqual([]);
  });

  it('returns unknown when no conclusions are available', () => {
    expect(getSummary([])).toBe(Conclusion.Unknown);
    expect(getSummary([Conclusion.Unknown])).toBe(Conclusion.Unknown);
  });

  it('uses the worst known conclusion when aggregating results', () => {
    expect(getSummary([Conclusion.Unknown, Conclusion.Good])).toBe(Conclusion.Good);
    expect(getSummary([Conclusion.Good, Conclusion.Fair])).toBe(Conclusion.Fair);
    expect(getSummary([Conclusion.Fair, Conclusion.Poor])).toBe(Conclusion.Poor);
    expect(getSummary([Conclusion.Poor, Conclusion.Good])).toBe(Conclusion.Poor);
  });
});
