import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { Conclusion, Forecasts } from '../../models/forecast';
import { Weather, WeatherCode } from '../../models/weather';
import { LimitService } from '../limit/limit.service';
import { TimeService } from '../time/time.service';
import { WeatherService } from '../weather/weather.service';
import { ForecastService } from './forecast.service';

describe('ForecastService', () => {
  let service: ForecastService;
  let weatherSignal: WritableSignal<Weather | null>;
  let timeSignal: WritableSignal<Date>;
  let conclusionFor: ReturnType<typeof vi.fn>;

  const june15 = new Date('2026-06-15T10:00:00.000Z');
  const june16 = new Date('2026-06-16T10:00:00.000Z');

  const createWeather = (): Weather => ({
    timezone: 'Europe/Amsterdam',
    time: [june15, june16],
    weatherCode: [WeatherCode.ClearSky, WeatherCode.Thunderstorm],
    sun: {
      isDay: [true, false],
      rise: [new Date('2026-06-15T03:00:00.000Z'), null],
      set: [new Date('2026-06-15T20:00:00.000Z'), new Date('2026-06-16T20:00:00.000Z')],
    },
    temperature: {
      at2m: [10, 11],
      at80m: [9, 10],
      at120m: [8, 9],
    },
    precipitation: [0, 25],
    windSpeed: {
      at10m: [10, 11],
      at80m: [12, 13],
      at120m: [14, 15],
    },
    windDirection: {
      at10m: [180, 190],
      at80m: [190, 200],
      at120m: [200, 210],
    },
    windGusts: [15, 16],
    cloudCover: [10, 80],
    visibility: [25, null],
  });

  beforeEach(() => {
    weatherSignal = signal<Weather | null>(null);
    timeSignal = signal(june15);
    conclusionFor = vi.fn(() => Conclusion.Good);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: WeatherService,
          useValue: { weather: { data: weatherSignal } },
        },
        {
          provide: TimeService,
          useValue: {
            time: timeSignal,
            dateKey: (date: Date) => date.toISOString().slice(0, 10),
            getDateForDay: (day: number) => new Date(Date.UTC(2026, 5, 15 + day, 0, 0, 0)),
          },
        },
        {
          provide: LimitService,
          useValue: { conclusionFor },
        },
      ],
    });

    service = TestBed.inject(ForecastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns null hourly forecasts and unknown conclusions without weather data', () => {
    expect(service.hourlyForecasts()).toBeNull();
    expect(service.forecasts()).toBeUndefined();
    expect(service.hourlyConclusions()).toBeNull();
    expect(service.conclusion()).toBe(Conclusion.Unknown);
  });

  it('maps all weather measurements into hourly forecasts', () => {
    weatherSignal.set(createWeather());

    const hourly = service.hourlyForecasts();

    expect(hourly).not.toBeNull();
    expect(Object.keys(hourly!)).toEqual([june15.toISOString(), june16.toISOString()]);

    const first = hourly![june15.toISOString()]!;
    expect(first.weatherCode).toEqual({ value: WeatherCode.ClearSky, conclusion: Conclusion.Good });
    expect(first.sun).toEqual({
      value: {
        isDay: true,
        rise: new Date('2026-06-15T03:00:00.000Z'),
        set: new Date('2026-06-15T20:00:00.000Z'),
      },
      conclusion: Conclusion.Good,
    });
    expect(first.temperature.value).toEqual({ at2m: 10, at80m: 9, at120m: 8 });
    expect(first.precipitation.value).toBe(0);
    expect(first.windSpeed.value).toEqual({ at10m: 10, at80m: 12, at120m: 14 });
    expect(first.windGusts.value).toBe(15);
    expect(first.windDirection.value).toEqual({ at10m: 180, at80m: 190, at120m: 200 });
    expect(first.cloudCover.value).toBe(10);
    expect(first.visibility.value).toBe(25);

    expect(conclusionFor).toHaveBeenCalledWith('weatherCode', WeatherCode.ClearSky);
    expect(conclusionFor).toHaveBeenCalledWith('temperature', { at2m: 10, at80m: 9, at120m: 8 });
  });

  it('uses sunset as the daily index fallback and leaves missing sun values null', () => {
    const weather = createWeather();
    weather.time = [june16];
    weather.weatherCode = [WeatherCode.Thunderstorm];
    weather.sun.rise = [null];
    weather.sun.set = [null];
    weather.sun.isDay = [false];
    weather.temperature = { at2m: [11], at80m: [10], at120m: [9] };
    weather.precipitation = [25];
    weather.windSpeed = { at10m: [11], at80m: [13], at120m: [15] };
    weather.windDirection = { at10m: [190], at80m: [200], at120m: [210] };
    weather.windGusts = [16];
    weather.cloudCover = [80];
    weather.visibility = [null];

    weatherSignal.set(weather);

    const forecast = service.hourlyForecasts()![june16.toISOString()]!;

    expect(forecast.sun.value).toEqual({ isDay: false, rise: null, set: null });
  });

  it('uses sunset when sunrise is unavailable for a date', () => {
    const weather = createWeather();
    weatherSignal.set(weather);

    const forecast = service.hourlyForecasts()![june16.toISOString()]!;

    expect(forecast.sun.value.rise).toBeNull();
    expect(forecast.sun.value.set).toEqual(new Date('2026-06-16T20:00:00.000Z'));
  });

  it('returns forecasts and conclusions for the selected timestamp', () => {
    conclusionFor.mockImplementation((key: keyof Forecasts) =>
      key === 'weatherCode' ? Conclusion.Poor : key === 'temperature' ? Conclusion.Fair : Conclusion.Good,
    );
    weatherSignal.set(createWeather());

    expect(service.forecasts()).toBe(service.hourlyForecasts()![june15.toISOString()]);
    expect(service.conclusion()).toBe(Conclusion.Poor);

    timeSignal.set(june16);
    expect(service.forecasts()).toBe(service.hourlyForecasts()![june16.toISOString()]);
  });

  it('returns Unknown when there are no forecast metrics', () => {
    weatherSignal.set(createWeather());

    conclusionFor.mockImplementation(() => Conclusion.Unknown);

    expect(service.conclusion()).toBe(Conclusion.Unknown);
  });

  it('summarizes hourly conclusions by the worst enabled metric', () => {
    weatherSignal.set(createWeather());

    conclusionFor.mockImplementation((key: keyof Forecasts) => {
      if (key === 'weatherCode') return Conclusion.Poor;
      if (key === 'temperature') return Conclusion.Fair;
      return Conclusion.Good;
    });

    const conclusions = service.hourlyConclusions();

    expect(conclusions![june15.toISOString()]).toBe(Conclusion.Poor);
    expect(conclusions![june16.toISOString()]).toBe(Conclusion.Poor);
  });

  it('groups hourly conclusions into the configured days', () => {
    const hourly = {
      [june15.toISOString()]: Conclusion.Good,
      [june16.toISOString()]: Conclusion.Poor,
      '2026-06-20T10:00:00.000Z': Conclusion.Fair,
    };

    const groups = service.getHourlyConclusionsByDay(hourly, 2);

    expect(groups).toHaveLength(2);
    expect(groups[0]).toEqual({ [june15.toISOString()]: Conclusion.Good });
    expect(groups[1]).toEqual({ [june16.toISOString()]: Conclusion.Poor });
  });
});
