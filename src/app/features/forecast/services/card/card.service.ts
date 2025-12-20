import { Injectable, signal } from '@angular/core';
import { ForecastValueDirectionComponent } from '../../components/forecast-value-direction/forecast-value-direction.component';
import { ForecastValueHeightComponent } from '../../components/forecast-value-height/forecast-value-height.component';
import { ForecastValueNumberComponent } from '../../components/forecast-value-number/forecast-value-number.component';
import { ForecastValueSunComponent } from '../../components/forecast-value-sun/forecast-value-sun.component';
import { ForecastValueWeatherComponent } from '../../components/forecast-value-weather/forecast-value-weather.component';
import { ForecastCard, ForecastType, Unit } from '../../models/forecast';

@Injectable({
  providedIn: 'root',
})
export class CardService {
  public readonly cards = signal(this.getCards());

  private getCards(): ForecastCard<any>[] {
    return [
      {
        component: ForecastValueWeatherComponent,
        type: ForecastType.Conditions,
        icon: 'bi-cloud-sun',
        property: 'weatherCode',
      },
      {
        component: ForecastValueSunComponent,
        type: ForecastType.Sun,
        icon: 'bi-sun',
        property: 'sun',
      },
      {
        component: ForecastValueHeightComponent,
        type: ForecastType.Temperature,
        icon: 'bi-thermometer-half',
        unit: Unit.DegreesCelsius,
        property: 'temperature',
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.Precipitation,
        icon: 'bi-cloud-rain',
        unit: Unit.Percent,
        property: 'precipitation',
      },
      {
        component: ForecastValueHeightComponent,
        type: ForecastType.WindSpeed,
        icon: 'bi-wind',
        unit: Unit.KilometersPerHour,
        property: 'windSpeed',
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.WindGusts,
        icon: 'bi-wind',
        unit: Unit.KilometersPerHour,
        property: 'windGusts',
      },
      {
        component: ForecastValueDirectionComponent,
        type: ForecastType.WindDirection,
        icon: 'bi-compass',
        unit: Unit.Degrees,
        property: 'windDirection',
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.CloudCover,
        icon: 'bi-clouds',
        unit: Unit.Percent,
        property: 'cloudCover',
      },
      {
        component: ForecastValueNumberComponent,
        type: ForecastType.Visibility,
        icon: 'bi-eye',
        unit: Unit.Kilometers,
        property: 'visibility',
      },
    ];
  }
}
