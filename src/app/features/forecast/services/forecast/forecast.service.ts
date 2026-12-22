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
  private readonly time = inject(TimeService).time;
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

    const forecasts: HourlyForecasts = {};

    for (let index = 0; index < weather.time.length; index++) {
      const time = weather.time[index];
      forecasts[time.toISOString()] = this.mapWeatherToForecasts(weather, index);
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

  private mapWeatherToForecasts(weather: Weather, index: number): Forecasts {
    const dailyIndex = this.getDailyIndex(weather, weather.time[index]);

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

  private getDailyIndex(weather: Weather, target: Date): number {
    const targetDate = this.getLocalDateKey(target);

    return weather.sun.rise.findIndex((sunrise, index) => {
      const sunset = weather.sun.set[index];
      const dailyTimestamp = sunrise ?? sunset;

      return dailyTimestamp !== null && this.getLocalDateKey(dailyTimestamp) === targetDate;
    });
  }

  private getLocalDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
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
