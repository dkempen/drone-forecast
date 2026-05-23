import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { WeatherCode } from '../../models/weather';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-weather',
  imports: [ForecastCardComponent, TranslocoPipe],
  templateUrl: './forecast-value-weather.component.html',
  styleUrl: './forecast-value-weather.component.scss',
})
export class ForecastValueWeatherComponent extends ForecastValueBaseComponent<WeatherCode> {
  protected readonly weatherCode = WeatherCode;

  protected getWeatherType(value: WeatherCode) {
    return this.weatherCode[value][0].toLowerCase() + this.weatherCode[value].slice(1);
  }
}
