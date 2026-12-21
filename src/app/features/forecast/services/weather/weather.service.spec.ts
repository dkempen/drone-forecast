import { TestBed } from '@angular/core/testing';

import { Weather, WeatherCode } from '../../models/weather';
import { WeatherResponse } from './weather-response.schema';
import { WeatherService } from './weather.service';

describe('WeatherService', () => {
  let service: WeatherService;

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
    TestBed.configureTestingModule({});
    service = TestBed.inject(WeatherService);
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
      at10m: [10, 11],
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
});
