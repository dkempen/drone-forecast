import { computed, inject, Injectable, signal } from '@angular/core';
import { ForecastValueHeightComponent } from '../../components/forecast-value-height/forecast-value-height.component';
import { ForecastValueNumberComponent } from '../../components/forecast-value-number/forecast-value-number.component';
import { ForecastValueSunComponent } from '../../components/forecast-value-sun/forecast-value-sun.component';
import { ForecastValueWeatherComponent } from '../../components/forecast-value-weather/forecast-value-weather.component';
import { Conclusion, Forecast, ForecastData, ForecastType, Unit } from '../../models/forecast';
import { DailyWeather, HourlyWeather } from '../../models/weather';
import { TimeService } from '../time/time.service';
import { WeatherService } from '../weather/weather.service';

@Injectable({
  providedIn: 'root',
})
export class ForecastService {
  private readonly weather = inject(WeatherService).weather;
  private readonly time = inject(TimeService).time;

  public readonly forecast = computed<Forecast | null>(() => {
    if (!this.weather.hasValue()) return null;

    const hourly = this.weather.value().hourly;
    const daily = this.weather.value().daily;

    const hourlyIndex = this.getHourIndex(hourly, this.time());
    const hourlyData = this.extractProperties(hourly, hourlyIndex);
    const dailyIndex = this.getDayIndex(daily, this.time());
    const dailyData = this.extractProperties(daily, dailyIndex);

    if (hourlyIndex < 0 || dailyIndex < 0) return null;

    return { ...hourlyData, ...dailyData };
  });

  private getHourIndex(hourly: HourlyWeather, target: Date): number {
    return hourly.time.findIndex((t) => t.getTime() === target.getTime());
  }

  private getDayIndex(daily: DailyWeather, target: Date): number {
    const targetDay = target.getDate();
    const targetMonth = target.getMonth();
    const targetYear = target.getFullYear();

    return daily.time.findIndex(
      (t) => t.getDate() === targetDay && t.getMonth() === targetMonth && t.getFullYear() === targetYear
    );
  }

  private extractProperties(hourly: HourlyWeather | DailyWeather, i: number) {
    const slice: any = {};

    for (const key of Object.keys(hourly)) {
      const value = (hourly as any)[key];

      if (Array.isArray(value)) {
        slice[key] = value[i];
      } else if (typeof value === 'object') {
        slice[key] = {};
        for (const subKey of Object.keys(value)) {
          slice[key][subKey] = value[subKey][i];
        }
      }
    }

    return slice as Forecast;
  }

  public readonly cards = signal(this.getCards());

  private getCards(): ForecastData<any>[] {
    return [
      {
        component: ForecastValueWeatherComponent,
        type: ForecastType.Conditions,
        icon: 'bi-cloud-sun',
        value: (forecast: Forecast) => forecast.weatherCode,
        conclusion: Conclusion.Safe,
      },
      {
        component: ForecastValueSunComponent,
        type: ForecastType.Sun,
        icon: 'bi-sun',
        value: (forecast: Forecast) => forecast.sun,
        conclusion: Conclusion.Safe,
      },
      {
        component: ForecastValueHeightComponent,
        type: ForecastType.Temperature,
        icon: 'bi-thermometer-half',
        value: (forecast: Forecast) => forecast.temperature,
        unit: Unit.DegreesCelsius,
        conclusion: Conclusion.Safe,
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.Precipitation,
        icon: 'bi-cloud-rain',
        value: (forecast: Forecast) => forecast.precipitationProbability,
        unit: Unit.Percent,
        conclusion: Conclusion.Safe,
      },
      {
        component: ForecastValueHeightComponent,
        type: ForecastType.WindSpeed,
        icon: 'bi-wind',
        value: (forecast: Forecast) => forecast.windSpeed,
        unit: Unit.KilometersPerHour,
        conclusion: Conclusion.Caution,
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.WindGusts,
        icon: 'bi-wind',
        value: (forecast: Forecast) => forecast.windGusts,
        unit: Unit.KilometersPerHour,
        conclusion: Conclusion.Dangerous,
      },
      {
        component: ForecastValueHeightComponent,
        type: ForecastType.WindDirection,
        icon: 'bi-compass',
        value: (forecast: Forecast) => forecast.windDirection,
        unit: Unit.Degrees,
        conclusion: Conclusion.Safe,
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.CloudCover,
        icon: 'bi-clouds',
        value: (forecast: Forecast) => forecast.cloudCover,
        unit: Unit.Percent,
        conclusion: Conclusion.Safe,
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.Visibility,
        icon: 'bi-eye',
        value: (forecast: Forecast) => forecast.visibility / 1000,
        unit: Unit.Kilometers,
        conclusion: Conclusion.Safe,
      },
    ];
  }
}
