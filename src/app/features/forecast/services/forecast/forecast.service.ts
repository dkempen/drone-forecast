import { computed, inject, Injectable } from '@angular/core';
import { Conclusion, Forecasts, HourlyConclusions, HourlyForecasts } from '../../models/forecast';
import { Weather } from '../../models/weather';
import { LimitService } from '../limit/limit.service';
import { TimeService } from '../time/time.service';
import { WeatherService } from '../weather/weather.service';

@Injectable({
  providedIn: 'root',
})
export class ForecastService {
  private readonly weather = inject(WeatherService).weather;
  private readonly time = inject(TimeService).time;
  private readonly limitService = inject(LimitService);

  public readonly forecasts = computed<Forecasts | undefined>(() => {
    return this.hourlyForecasts() ? this.hourlyForecasts()![this.time().toISOString()] : undefined;
  });

  public readonly hourlyForecasts = computed<HourlyForecasts | null>(() => {
    if (!this.weather.hasValue()) return null;

    const forecasts: HourlyForecasts = {};
    const weather = this.weather.value();

    for (let i = 0; i < weather.time.length; i++) {
      const time = new Date(weather.time[i]);
      const index = this.getIndex(weather, time);
      if (index < 0) continue;

      const forecast = this.mapWeatherToForecasts(weather, index);
      forecasts[time.toISOString()] = forecast;
    }

    return forecasts;
  });

  public readonly conclusion = computed<Conclusion>(() => {
    const forecasts = this.forecasts();
    if (!forecasts) return Conclusion.Unknown;

    const keys = Object.keys(forecasts) as (keyof Forecasts)[];
    const list = keys.map((k) => forecasts[k].conclusion);
    const conclusion = Object.values(Conclusion);
    const summary = list.sort((a, b) => conclusion.indexOf(b) - conclusion.indexOf(a))[0];
    return summary;
  });

  public readonly hourlyConclusions = computed<HourlyConclusions | null>(() => {
    const hourlyForecasts = this.hourlyForecasts();
    if (!hourlyForecasts) return null;

    const result: HourlyConclusions = {};
    const timestamps = Object.keys(hourlyForecasts);
    const conclusion = Object.values(Conclusion);

    for (const timestamp of timestamps) {
      const forecastEntry = hourlyForecasts[timestamp];
      const keys = Object.keys(forecastEntry) as (keyof Forecasts)[];
      const list = keys.map((k) => forecastEntry[k].conclusion);
      const summary = list.sort((a, b) => conclusion.indexOf(b) - conclusion.indexOf(a))[0];
      result[timestamp] = summary;
    }

    return result;
  });

  public getHourlyForDay<T extends HourlyForecasts | HourlyConclusions>(hourly: T, dayNumber: number): T {
    const day = new Date();
    day.setDate(day.getDate() + dayNumber);
    return Object.fromEntries(
      Object.entries(hourly).filter(([isoTimestamp]) => {
        const date = new Date(isoTimestamp);
        return (
          date.getFullYear() === day.getFullYear() &&
          date.getMonth() === day.getMonth() &&
          date.getDate() === day.getDate()
        );
      }),
    ) as T;
  }

  private getIndex(weather: Weather, target: Date): number {
    return weather.time.findIndex((time) => time.getTime() === target.getTime());
  }

  private mapWeatherToForecasts(weather: Weather, index: number): Forecasts {
    const result = {} as Forecasts;

    for (const k in weather) {
      const key = k as keyof Forecasts;
      const weatherKey = k as keyof Weather;
      if (Object.prototype.hasOwnProperty.call(weather, weatherKey)) {
        const weatherValue = weather[weatherKey] as never;
        if (typeof weatherValue === 'object' && !Array.isArray(weatherValue) && weatherValue !== null) {
          const value = this.mapHeightOrObject(weatherValue, index);
          /* eslint-disable @typescript-eslint/no-explicit-any */
          result[key] = { value, conclusion: this.limitService.conclusionFor(key, value) } as any;
        } else if (Array.isArray(weatherValue)) {
          const value = weatherValue[index];
          result[key] = { value, conclusion: this.limitService.conclusionFor(key, value) } as any;
        }
      }
    }

    return result;
  }

  private mapHeightOrObject(obj: any, index: number): any {
    const mapped: any = {};
    /* eslint-enable @typescript-eslint/no-explicit-any */
    for (const k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) {
        const v = obj[k];
        const i = k === 'rise' || k === 'set' ? Math.floor(index / 24) : index;
        mapped[k] = Array.isArray(v) ? v[i] : v;
      }
    }
    return mapped;
  }
}
