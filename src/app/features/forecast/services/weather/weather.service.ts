// spell-checker: disable
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';
import { firstValueFrom, takeUntil } from 'rxjs';
import { abortNotifier } from '../../../../shared/util/abort-notifier/abort-notifier';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Weather, WeatherCode } from '../../models/weather';
import { LocationService } from '../location/location.service';
import { WeatherResponse, weatherResponseSchema } from './weather-response.schema';

const REFRESH_INTERVAL_MS = 1 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15_000;

const KNOWN_WEATHER_CODES = new Set<number>(
  Object.values(WeatherCode).filter((value): value is WeatherCode => typeof value === 'number'),
);

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly location = inject(LocationService).currentLocation;
  private readonly settings = inject(SettingsService);

  private readonly days = this.settings.select((x) => x.app.forecastDays);

  public readonly weather = injectQuery(() => {
    const location = this.location();
    const forecastDays = this.days();

    // Forecast queries for all locations, including device-derived coordinates, are deliberately persisted for offline use.
    // Device coordinates stay transient in settings; only their coordinate-keyed forecast cache is retained locally.
    return {
      queryKey: ['weather', location?.latitude, location?.longitude, forecastDays],
      enabled: location !== null,
      staleTime: REFRESH_INTERVAL_MS,
      refetchInterval: REFRESH_INTERVAL_MS,
      queryFn: async ({ signal }) => {
        if (!location) {
          throw new Error('No location available.');
        }

        const response = await firstValueFrom(
          this.http
            .get<unknown>('https://api.open-meteo.com/v1/forecast', {
              params: {
                latitude: location.latitude,
                longitude: location.longitude,
                timezone: 'auto',
                timeformat: 'unixtime',
                temperature_unit: 'celsius',
                wind_speed_unit: 'kmh',
                forecast_days: forecastDays,
                hourly: [
                  'precipitation_probability',
                  'weather_code',
                  'is_day',
                  'cloud_cover',
                  'visibility',
                  'temperature_2m',
                  'temperature_80m',
                  'temperature_120m',
                  'wind_speed_10m',
                  'wind_speed_80m',
                  'wind_speed_120m',
                  'wind_direction_10m',
                  'wind_direction_80m',
                  'wind_direction_120m',
                  'wind_gusts_10m',
                ].join(','),
                daily: 'sunrise,sunset',
                models: 'best_match',
              },
              timeout: REQUEST_TIMEOUT_MS,
            })
            .pipe(takeUntil(abortNotifier(signal))),
        );

        return weatherResponseSchema.parse(response);
      },
      select: (forecast) => this.mapToWeather(forecast),
    };
  });

  public readonly hasLocation = computed(() => this.location() !== null);

  public readonly lastUpdated = computed(() => {
    const timestamp = this.weather.dataUpdatedAt();
    return timestamp ? new Date(timestamp) : null;
  });

  public refresh(): void {
    void this.weather.refetch();
  }

  private mapToWeather(forecast: WeatherResponse): Weather {
    const hourly = forecast.hourly;
    const daily = forecast.daily;

    return {
      timezone: forecast.timezone,
      time: hourly.time.map((timestamp) => this.toDate(timestamp)),
      weatherCode: hourly.weather_code.map((value) => this.toWeatherCode(value)),
      sun: {
        isDay: hourly.is_day.map((value) => (value === null ? null : value === 1)),
        rise: daily.sunrise.map((value) => this.toNullableDate(value)),
        set: daily.sunset.map((value) => this.toNullableDate(value)),
      },
      temperature: {
        at2m: hourly.temperature_2m,
        at80m: hourly.temperature_80m,
        at120m: hourly.temperature_120m,
      },
      // Keep the concise UI label "Precipitation"; the API value is precipitation probability.
      precipitation: hourly.precipitation_probability,
      windSpeed: {
        at10m: hourly.wind_speed_10m,
        at80m: hourly.wind_speed_80m,
        at120m: hourly.wind_speed_120m,
      },
      windDirection: {
        at10m: hourly.wind_direction_10m,
        at80m: hourly.wind_direction_80m,
        at120m: hourly.wind_direction_120m,
      },
      // Open-Meteo only provides gusts at 10m; this value is independent of the selected assessment altitude.
      windGusts: hourly.wind_gusts_10m,
      cloudCover: hourly.cloud_cover,
      visibility: hourly.visibility.map((value) => (value === null ? null : value / 1000)),
    };
  }

  private toDate(timestamp: number): Date {
    return new Date(timestamp * 1000);
  }

  private toNullableDate(timestamp: number | null): Date | null {
    return timestamp === null ? null : this.toDate(timestamp);
  }

  private toWeatherCode(value: number | null): WeatherCode | null {
    if (value === null || !KNOWN_WEATHER_CODES.has(value)) {
      return null;
    }

    return value as WeatherCode;
  }
}
