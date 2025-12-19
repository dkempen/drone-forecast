// spell-checker: disable
import { httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { DailyWeather, HourlyWeather, Weather, WeatherCode } from '../../models/weather';
import { LocationService } from '../location/location.service';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private location = inject(LocationService).currentLocation;
  private readonly timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  public readonly weather = httpResource<Weather>(
    () => {
      if (!this.location()) return undefined;

      return {
        url: 'https://api.open-meteo.com/v1/forecast',
        params: {
          latitude: this.location()!.latitude,
          longitude: this.location()!.longitude,
          timezone: this.timezone,
          temperature_unit: 'celsius',
          windspeed_unit: 'kmh',
          hourly: [
            'precipitation_probability',
            'weathercode',
            'is_day',
            'cloudcover',
            'visibility',
            'temperature_2m',
            'temperature_80m',
            'temperature_120m',
            'windspeed_10m',
            'windspeed_80m',
            'windspeed_120m',
            'winddirection_10m',
            'winddirection_80m',
            'winddirection_120m',
            'windgusts_10m',
          ].join(','),
          daily: ['sunrise', 'sunset'].join(','),
          models: 'best_match',
        },
      };
    },
    { parse: (response: unknown): Weather => this.mapToWeather(response as WeatherResponse) }
  );

  private mapToWeather(forecast: WeatherResponse): Weather {
    const h = forecast.hourly;
    const d = forecast.daily;

    const hourly: HourlyWeather = {
      time: h.time.map((x) => new Date(x)),
      precipitationProbability: h.precipitation_probability,
      weatherCode: h.weathercode,
      isDay: h.is_day,
      cloudCover: h.cloudcover,
      visibility: h.visibility,
      temperature: {
        at10m: h.temperature_2m,
        at80m: h.temperature_80m,
        at120m: h.temperature_120m,
      },
      windSpeed: {
        at10m: h.windspeed_10m,
        at80m: h.windspeed_80m,
        at120m: h.windspeed_120m,
      },
      windDirection: {
        at10m: h.winddirection_10m,
        at80m: h.winddirection_80m,
        at120m: h.winddirection_120m,
      },
      windGusts: h.windgusts_10m,
    };

    const daily: DailyWeather = {
      time: d.time.map((x) => {
        const [year, month, day] = x.split('-').map(Number);
        return new Date(year, month - 1, day, 0, 0, 0, 0);
      }),
      sun: {
        sunrise: d.sunrise.map((x) => new Date(x)),
        sunset: d.sunset.map((x) => new Date(x)),
      },
    };

    return { hourly, daily };
  }
}

interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  hourly: HourlyResponse;
  daily: DailyResponse;
}

interface HourlyResponse {
  time: string[];
  precipitation_probability: number[];
  weathercode: WeatherCode[];
  is_day: boolean[];
  cloudcover: number[];
  visibility: number[];
  temperature_2m: number[];
  temperature_80m: number[];
  temperature_120m: number[];
  windspeed_10m: number[];
  windspeed_80m: number[];
  windspeed_120m: number[];
  winddirection_10m: number[];
  winddirection_80m: number[];
  winddirection_120m: number[];
  windgusts_10m: number[];
}

interface DailyResponse {
  time: string[];
  sunrise: string[];
  sunset: string[];
}
