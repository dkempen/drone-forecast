// spell-checker: disable
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { injectQuery, toResource } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Weather, WeatherCode } from '../../models/weather';
import { LocationService } from '../location/location.service';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const REFRESH_INTERVAL_MS = 1 * 60 * 60 * 1000; // 1 hour

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly location = inject(LocationService).currentLocation;
  private readonly settings = inject(SettingsService);

  private readonly days = this.settings.get((x) => x.app.forecastDays);
  private readonly timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  private readonly query = injectQuery(() => {
    const location = this.location();
    const forecastDays = Math.min(this.days(), 7);

    return {
      queryKey: ['weather', location?.latitude, location?.longitude, forecastDays, this.timezone],
      enabled: location !== null,
      gcTime: forecastDays * DAY_IN_MS,
      staleTime: REFRESH_INTERVAL_MS,
      refetchInterval: REFRESH_INTERVAL_MS,
      queryFn: () => {
        if (!location) {
          throw new Error('No location available.');
        }

        return firstValueFrom(
          this.http.get<WeatherResponse>('https://api.open-meteo.com/v1/forecast', {
            params: {
              latitude: location.latitude,
              longitude: location.longitude,
              timezone: this.timezone,
              temperature_unit: 'celsius',
              windspeed_unit: 'kmh',
              forecast_days: forecastDays,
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
              daily: 'sunrise,sunset',
              models: 'best_match',
            },
          }),
        );
      },
      select: (forecast) => this.mapToWeather(forecast),
    };
  });

  public readonly weather = toResource(this.query);

  public refresh(): void {
    void this.query.refetch();
  }

  public readonly hasLocation = computed(() => this.location() !== null);

  public readonly lastUpdated = computed(() => {
    const timestamp = this.query.dataUpdatedAt();
    return timestamp ? new Date(timestamp) : null;
  });

  private mapToWeather(forecast: WeatherResponse): Weather {
    const h = forecast.hourly;
    const d = forecast.daily;

    return {
      time: h.time.map((x) => new Date(x)),
      weatherCode: h.weathercode,
      sun: {
        isDay: h.is_day.map((x) => x === 1),
        rise: d.sunrise.map((x) => new Date(x)),
        set: d.sunset.map((x) => new Date(x)),
      },
      temperature: { at10m: h.temperature_2m, at80m: h.temperature_80m, at120m: h.temperature_120m },
      precipitation: h.precipitation_probability,
      windSpeed: { at10m: h.windspeed_10m, at80m: h.windspeed_80m, at120m: h.windspeed_120m },
      windDirection: { at10m: h.winddirection_10m, at80m: h.winddirection_80m, at120m: h.winddirection_120m },
      windGusts: h.windgusts_10m,
      cloudCover: h.cloudcover,
      visibility: h.visibility.map((x) => x / 1000),
    };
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
  is_day: number[];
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
