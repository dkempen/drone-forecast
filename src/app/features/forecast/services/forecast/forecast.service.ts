import { Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { delay, of } from 'rxjs';
import { ForecastValueHeightComponent } from '../../components/forecast-value-height/forecast-value-height.component';
import { ForecastValueNumberComponent } from '../../components/forecast-value-number/forecast-value-number.component';
import { ForecastValueWeatherComponent } from '../../components/forecast-value-weather/forecast-value-weather.component';
import { Conclusion, Forecast, ForecastData, ForecastType, Unit } from '../../models/forecast';
import { WeatherCode } from '../../models/weather';

@Injectable({
  providedIn: 'root',
})
export class ForecastService {
  private readonly testForecast: Forecast = {
    weather: WeatherCode.Overcast,
    windGusts: 56,
    precipitation: 0,
    isDay: true,
    cloudCover: 0,
    temperature: {
      at10m: 20,
      at80m: 18,
      at120m: 16,
    },
    windSpeed: {
      at10m: 40,
      at80m: 42,
      at120m: 44,
    },
    windDirection: {
      at10m: 200,
      at80m: 180,
      at120m: 190,
    },
    sun: {
      sunrise: new Date(),
      sunset: new Date(),
    },
    visibility: 1000,
  };

  public readonly forecast = rxResource({
    stream: () => of(this.testForecast).pipe(delay(200)),
  });

  public readonly cards = signal(this.getCards());

  private getCards(): ForecastData<any>[] {
    return [
      {
        component: ForecastValueWeatherComponent,
        type: ForecastType.Conditions,
        icon: 'bi-cloud-sun',
        value: (forecast: Forecast) => forecast.weather,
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
        component: ForecastValueNumberComponent,
        type: ForecastType.Precipitation,
        icon: 'bi-cloud-rain',
        value: (forecast: Forecast) => forecast.precipitation,
        unit: Unit.Percent,
        conclusion: Conclusion.Safe,
      },
    ];
  }
}
