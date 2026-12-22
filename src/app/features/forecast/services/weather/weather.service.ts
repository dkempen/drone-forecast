// spell-checker: disable
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { injectQuery, toResource } from '@tanstack/angular-query';
import { firstValueFrom, fromEvent, of, takeUntil } from 'rxjs';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Weather, WeatherCode } from '../../models/weather';
import { LocationService } from '../location/location.service';
import { WeatherResponse, weatherResponseSchema } from './weather-response.schema';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const REFRESH_INTERVAL_MS = 1 * 60 * 60 * 1000;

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
  private readonly timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  private readonly query = injectQuery(() => {
    const location = this.location();
    const forecastDays = this.days();

    // Coordinate-keyed forecasts are deliberately persisted so previously viewed locations remain available offline.
    // Device coordinates remain transient settings-wise, even though their forecast cache is retained locally.
    return {
      queryKey: ['weather', location?.latitude, location?.longitude, forecastDays, this.timezone],
      enabled: location !== null,
      gcTime: forecastDays * DAY_IN_MS,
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
                timezone: this.timezone,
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
            })
            .pipe(takeUntil(signal.aborted ? of(null) : fromEvent(signal, 'abort'))),
        );

        return weatherResponseSchema.parse(response);
      },
      select: (forecast) => this.mapToWeather(forecast),
    };
  });

  public readonly weather = toResource(this.query);

  public readonly hasLocation = computed(() => this.location() !== null);

  public readonly lastUpdated = computed(() => {
    const timestamp = this.query.dataUpdatedAt();
    return timestamp ? new Date(timestamp) : null;
  });

  public refresh(): void {
    void this.query.refetch();
  }

  private mapToWeather(forecast: WeatherResponse): Weather {
    const hourly = forecast.hourly;
    const daily = forecast.daily;

    return {
      time: hourly.time.map((timestamp) => this.toDate(timestamp)),
      weatherCode: hourly.weather_code.map((value) => this.toWeatherCode(value)),
      sun: {
        isDay: hourly.is_day.map((value) => (value === null ? null : value === 1)),
        rise: daily.sunrise.map((value) => this.toNullableDate(value)),
        set: daily.sunset.map((value) => this.toNullableDate(value)),
      },
      temperature: {
        // The 2m API measurement intentionally occupies the generic 10m slot as a model simplification.
        at10m: hourly.temperature_2m,
        at80m: hourly.temperature_80m,
        at120m: hourly.temperature_120m,
      },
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
      // Wind gusts intentionally use the available 10m measurement for every selected assessment altitude.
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
