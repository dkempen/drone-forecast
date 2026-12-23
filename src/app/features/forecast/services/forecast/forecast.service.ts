import { computed, inject, Injectable } from '@angular/core';
import {
  Conclusion,
  Forecast,
  Forecasts,
  ForecastValueType,
  Height,
  HourlyConclusions,
  HourlyForecasts,
  Sun,
  Temperature,
} from '../../models/forecast';
import { Weather } from '../../models/weather';
import { LimitService } from '../limit/limit.service';
import { TimeService } from '../time/time.service';
import { WeatherService } from '../weather/weather.service';

@Injectable({
  providedIn: 'root',
})
export class ForecastService {
  private readonly weather = inject(WeatherService).weather.value;
  private readonly timeService = inject(TimeService);
  private readonly time = this.timeService.time;
  private readonly limitService = inject(LimitService);

  public readonly forecasts = computed<Forecasts | undefined>(() => {
    const hourlyForecasts = this.hourlyForecasts();
    return hourlyForecasts?.[this.time().toISOString()];
  });

  public readonly hourlyForecasts = computed<HourlyForecasts | null>(() => {
    const weather = this.weather();

    if (!weather) {
      return null;
    }

    const dailyIndexes = new Map<string, number>();

    for (let index = 0; index < weather.sun.rise.length; index++) {
      const dailyTimestamp = weather.sun.rise[index] ?? weather.sun.set[index];

      if (dailyTimestamp === null) {
        continue;
      }

      const dateKey = this.timeService.dateKey(dailyTimestamp);

      if (!dailyIndexes.has(dateKey)) {
        dailyIndexes.set(dateKey, index);
      }
    }

    const forecasts: HourlyForecasts = {};

    for (let index = 0; index < weather.time.length; index++) {
      const time = weather.time[index];
      const dailyIndex = dailyIndexes.get(this.timeService.dateKey(time)) ?? -1;

      forecasts[time.toISOString()] = this.mapWeatherToForecasts(weather, index, dailyIndex);
    }

    return forecasts;
  });

  public readonly conclusion = computed<Conclusion>(() => {
    const forecasts = this.forecasts();

    if (!forecasts) {
      return Conclusion.Unknown;
    }

    return this.getSummary(Object.values(forecasts).map((forecast) => forecast.conclusion));
  });

  public readonly hourlyConclusions = computed<HourlyConclusions | null>(() => {
    const hourlyForecasts = this.hourlyForecasts();

    if (!hourlyForecasts) {
      return null;
    }

    return Object.fromEntries(
      Object.entries(hourlyForecasts).map(([timestamp, forecast]) => [
        timestamp,
        this.getSummary(Object.values(forecast).map((entry) => entry.conclusion)),
      ]),
    );
  });

  public getHourlyConclusionsByDay(hourly: HourlyConclusions, daysAhead: number): HourlyConclusions[] {
    const groups = Array.from({ length: daysAhead }, () => ({}) as HourlyConclusions);
    const dayIndexes = new Map<string, number>();

    for (let day = 0; day < daysAhead; day++) {
      dayIndexes.set(this.timeService.dateKey(this.timeService.getDateForDay(day)), day);
    }

    for (const [timestamp, conclusion] of Object.entries(hourly)) {
      const day = dayIndexes.get(this.timeService.dateKey(new Date(timestamp)));

      if (day !== undefined) {
        groups[day][timestamp] = conclusion;
      }
    }

    return groups;
  }

  public getHourlyForDay<T extends HourlyForecasts | HourlyConclusions>(hourly: T, dayNumber: number): T {
    const targetDate = this.timeService.dateKey(this.timeService.getDateForDay(dayNumber));

    return Object.fromEntries(
      Object.entries(hourly).filter(
        ([isoTimestamp]) => this.timeService.dateKey(new Date(isoTimestamp)) === targetDate,
      ),
    ) as T;
  }

  private mapWeatherToForecasts(weather: Weather, index: number, dailyIndex: number): Forecasts {
    const sun: Sun = {
      isDay: weather.sun.isDay[index],
      rise: dailyIndex < 0 ? null : weather.sun.rise[dailyIndex],
      set: dailyIndex < 0 ? null : weather.sun.set[dailyIndex],
    };

    const temperature: Temperature = {
      at2m: weather.temperature.at2m[index],
      at80m: weather.temperature.at80m[index],
      at120m: weather.temperature.at120m[index],
    };

    const windSpeed: Height = {
      at10m: weather.windSpeed.at10m[index],
      at80m: weather.windSpeed.at80m[index],
      at120m: weather.windSpeed.at120m[index],
    };

    const windDirection: Height = {
      at10m: weather.windDirection.at10m[index],
      at80m: weather.windDirection.at80m[index],
      at120m: weather.windDirection.at120m[index],
    };

    return {
      weatherCode: this.createForecast('weatherCode', weather.weatherCode[index]),
      sun: this.createForecast('sun', sun),
      temperature: this.createForecast('temperature', temperature),
      precipitation: this.createForecast('precipitation', weather.precipitation[index]),
      windSpeed: this.createForecast('windSpeed', windSpeed),
      windGusts: this.createForecast('windGusts', weather.windGusts[index]),
      windDirection: this.createForecast('windDirection', windDirection),
      cloudCover: this.createForecast('cloudCover', weather.cloudCover[index]),
      visibility: this.createForecast('visibility', weather.visibility[index]),
    };
  }

  private createForecast<TValue extends ForecastValueType>(key: keyof Forecasts, value: TValue): Forecast<TValue> {
    return {
      value,
      conclusion: this.limitService.conclusionFor(key, value),
    };
  }

  private getSummary(conclusions: Conclusion[]): Conclusion {
    // Intentional assessment policy: an unavailable metric does not suppress the result when other enabled metrics can be assessed.
    const priority = [Conclusion.Unknown, Conclusion.Good, Conclusion.Fair, Conclusion.Poor];

    return conclusions.reduce(
      (worst, current) => (priority.indexOf(current) > priority.indexOf(worst) ? current : worst),
      Conclusion.Unknown,
    );
  }
}
