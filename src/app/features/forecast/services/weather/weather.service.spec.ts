import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { vi } from 'vitest';

import { Weather, WeatherCode } from '../../models/weather';
import { LocationService } from '../location/location.service';
import { WeatherResponse } from './weather-response.schema';
import { WeatherService } from './weather.service';

describe('WeatherService', () => {
  let service: WeatherService;
  let http: HttpTestingController;
  let location: WritableSignal<{ latitude: number; longitude: number } | null>;

  const firstTimestamp = 1781517600;
  const secondTimestamp = firstTimestamp + 3600;
  const sunriseTimestamp = firstTimestamp - 4 * 3600;
  const sunsetTimestamp = firstTimestamp + 12 * 3600;

  const createResponse = (): WeatherResponse => ({
    latitude: 52.1,
    longitude: 4.3,
    generationtime_ms: 0.1,
    utc_offset_seconds: 3600,
    timezone: 'Europe/Amsterdam',
    timezone_abbreviation: 'CET',
    elevation: 10,
    hourly: {
      time: [firstTimestamp, secondTimestamp],
      precipitation_probability: [0, 25],
      weather_code: [WeatherCode.ClearSky, 999],
      is_day: [1, 0],
      cloud_cover: [10, 80],
      visibility: [2500, null],
      temperature_2m: [10, 11],
      temperature_80m: [9, 10],
      temperature_120m: [8, 9],
      wind_speed_10m: [10, 11],
      wind_speed_80m: [12, 13],
      wind_speed_120m: [14, 15],
      wind_direction_10m: [180, 190],
      wind_direction_80m: [190, 200],
      wind_direction_120m: [200, 210],
      wind_gusts_10m: [15, 16],
    },
    daily: {
      time: [firstTimestamp],
      sunrise: [sunriseTimestamp],
      sunset: [sunsetTimestamp],
    },
  });

  beforeEach(() => {
    localStorage.removeItem('settings');

    location = signal<{ latitude: number; longitude: number } | null>(null);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LocationService,
          useValue: { currentLocation: location.asReadonly() },
        },
      ],
    });

    TestBed.inject(QueryClient).setQueryDefaults(['weather'], { retry: false });

    service = TestBed.inject(WeatherService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify({ ignoreCancelled: true });
    TestBed.resetTestingModule();
    localStorage.removeItem('settings');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('maps API timestamps and weather measurements to the application model', () => {
    const mapToWeather = (
      service as unknown as {
        mapToWeather: (response: WeatherResponse) => Weather;
      }
    ).mapToWeather.bind(service);

    const weather = mapToWeather(createResponse());

    expect(weather.time).toEqual([new Date(firstTimestamp * 1000), new Date(secondTimestamp * 1000)]);

    expect(weather.temperature).toEqual({
      at2m: [10, 11],
      at80m: [9, 10],
      at120m: [8, 9],
    });

    expect(weather.windSpeed).toEqual({
      at10m: [10, 11],
      at80m: [12, 13],
      at120m: [14, 15],
    });

    expect(weather.windDirection).toEqual({
      at10m: [180, 190],
      at80m: [190, 200],
      at120m: [200, 210],
    });

    expect(weather.precipitation).toEqual([0, 25]);
    expect(weather.windGusts).toEqual([15, 16]);
    expect(weather.cloudCover).toEqual([10, 80]);
  });

  it('converts day/night values and ignores unknown weather codes', () => {
    const mapToWeather = (
      service as unknown as {
        mapToWeather: (response: WeatherResponse) => Weather;
      }
    ).mapToWeather.bind(service);

    const weather = mapToWeather(createResponse());

    expect(weather.weatherCode).toEqual([WeatherCode.ClearSky, null]);
    expect(weather.sun.isDay).toEqual([true, false]);
  });

  it('converts visibility from metres to kilometres and preserves missing values', () => {
    const mapToWeather = (
      service as unknown as {
        mapToWeather: (response: WeatherResponse) => Weather;
      }
    ).mapToWeather.bind(service);

    const weather = mapToWeather(createResponse());

    expect(weather.visibility).toEqual([2.5, null]);
  });

  it('converts nullable sunrise and sunset timestamps to dates', () => {
    const mapToWeather = (
      service as unknown as {
        mapToWeather: (response: WeatherResponse) => Weather;
      }
    ).mapToWeather.bind(service);

    const response = createResponse();
    response.daily.sunrise = [null];
    response.daily.sunset = [sunsetTimestamp];

    const weather = mapToWeather(response);

    expect(weather.sun.rise).toEqual([null]);
    expect(weather.sun.set).toEqual([new Date(sunsetTimestamp * 1000)]);
  });

  it('preserves null weather codes and day/night values', () => {
    const mapToWeather = (
      service as unknown as {
        mapToWeather: (response: WeatherResponse) => Weather;
      }
    ).mapToWeather.bind(service);

    const response = createResponse();
    response.hourly.weather_code = [null, 999];
    response.hourly.is_day = [null, 1];

    const weather = mapToWeather(response);

    expect(weather.weatherCode).toEqual([null, null]);
    expect(weather.sun.isDay).toEqual([null, true]);
  });

  it('does not request weather until a location is available', async () => {
    expect(service.hasLocation()).toBe(false);
    expect(service.weather.data()).toBeUndefined();
    expect(service.lastUpdated()).toBeNull();

    await TestBed.tick();

    http.expectNone('https://api.open-meteo.com/v1/forecast');
  });

  it('keeps cached weather available when a background refresh fails', async () => {
    location.set({ latitude: 52.37, longitude: 4.9 });

    await TestBed.tick();

    const request = http.expectOne((candidate) => candidate.url === 'https://api.open-meteo.com/v1/forecast');

    request.flush(createResponse());

    await vi.waitFor(() => expect(service.weather.data()).toBeDefined());

    const cachedWeather = service.weather.data();

    service.refresh();

    await TestBed.tick();

    const refreshRequest = http.expectOne((candidate) => candidate.url === 'https://api.open-meteo.com/v1/forecast');

    refreshRequest.flush('Refresh failed', {
      status: 500,
      statusText: 'Server Error',
    });

    await vi.waitFor(() => expect(service.weather.isError()).toBe(true));

    expect(service.weather.data()).toBe(cachedWeather);
    expect(service.lastUpdated()).toBeInstanceOf(Date);
  });

  it('loads weather for the selected location and refreshes on demand', async () => {
    location.set({ latitude: 52.37, longitude: 4.9 });

    await TestBed.tick();

    const request = http.expectOne((candidate) => candidate.url === 'https://api.open-meteo.com/v1/forecast');

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('latitude')).toBe('52.37');
    expect(request.request.params.get('longitude')).toBe('4.9');

    request.flush(createResponse());

    await vi.waitFor(() => expect(service.weather.data()).toBeDefined());

    expect(service.hasLocation()).toBe(true);
    expect(service.lastUpdated()).toBeInstanceOf(Date);

    service.refresh();

    await TestBed.tick();

    const refreshRequest = http.expectOne((candidate) => candidate.url === 'https://api.open-meteo.com/v1/forecast');

    refreshRequest.flush(createResponse());

    await vi.waitFor(() => expect(service.weather.data()).toBeDefined());
  });
});
