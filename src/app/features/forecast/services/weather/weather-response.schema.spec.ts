// spell-checker: disable
import { describe, expect, it } from 'vitest';
import { weatherResponseSchema } from './weather-response.schema';

const createResponse = () => ({
  latitude: 52.1,
  longitude: 4.3,
  generationtime_ms: 0.1,
  utc_offset_seconds: 3600,
  timezone: 'Europe/Amsterdam',
  timezone_abbreviation: 'CET',
  elevation: 10,
  hourly: {
    time: [1797505200, 1797508800],
    precipitation_probability: [0, null],
    weather_code: [0, null],
    is_day: [1, null],
    cloud_cover: [10, null],
    visibility: [10000, null],
    temperature_2m: [10, null],
    temperature_80m: [9, null],
    temperature_120m: [8, null],
    wind_speed_10m: [10, null],
    wind_speed_80m: [12, null],
    wind_speed_120m: [14, null],
    wind_direction_10m: [180, null],
    wind_direction_80m: [190, null],
    wind_direction_120m: [200, null],
    wind_gusts_10m: [15, null],
  },
  daily: {
    time: [1797462000],
    sunrise: [1797480000],
    sunset: [1797520000],
  },
});

describe('weatherResponseSchema', () => {
  it('accepts a valid Open-Meteo response using current variable names', () => {
    expect(weatherResponseSchema.safeParse(createResponse()).success).toBe(true);
  });

  it('accepts nullable measurements', () => {
    const response = createResponse();

    expect(weatherResponseSchema.safeParse(response).success).toBe(true);
  });

  it('rejects missing required response fields', () => {
    const response = createResponse() as Record<string, unknown>;
    delete response['latitude'];

    expect(weatherResponseSchema.safeParse(response).success).toBe(false);
  });

  it('rejects mismatched hourly array lengths', () => {
    const response = createResponse();
    response.hourly.temperature_2m = [10];

    expect(weatherResponseSchema.safeParse(response).success).toBe(false);
  });

  it('rejects mismatched daily array lengths', () => {
    const response = createResponse();
    response.daily.sunrise = [];

    expect(weatherResponseSchema.safeParse(response).success).toBe(false);
  });

  it('accepts an unknown numeric weather code for safe downstream handling', () => {
    const response = createResponse();
    response.hourly.weather_code = [123, null];

    expect(weatherResponseSchema.safeParse(response).success).toBe(true);
  });

  it.each([0, 1, null])('accepts valid is_day value %s', (value) => {
    const response = createResponse();
    response.hourly.is_day = [value, null];

    expect(weatherResponseSchema.safeParse(response).success).toBe(true);
  });

  it.each([-1, 2, 3, 100])('rejects invalid is_day value %s', (value) => {
    const response = createResponse();
    response.hourly.is_day = [value, null];

    expect(weatherResponseSchema.safeParse(response).success).toBe(false);
  });
});
