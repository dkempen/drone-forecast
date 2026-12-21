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

  private readonly days = this.settings.get((x) => x.app.forecastDays);
  private readonly timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  private readonly query = injectQuery(() => {
    const location = this.location();
    const forecastDays = this.days();

    // Coordinates intentionally identify the cache entry: forecasts for different locations must remain separate.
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
      weatherCode: hourly.weathercode.map((value) => this.toWeatherCode(value)),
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
        at10m: hourly.windspeed_10m,
        at80m: hourly.windspeed_80m,
        at120m: hourly.windspeed_120m,
      },
      windDirection: {
        at10m: hourly.winddirection_10m,
        at80m: hourly.winddirection_80m,
        at120m: hourly.winddirection_120m,
      },
      // Wind gusts only provides a 10m API measurement.
      windGusts: hourly.windgusts_10m,
      cloudCover: hourly.cloudcover,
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
