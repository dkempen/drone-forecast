import { Component } from '@angular/core';
import { DisplayPipe } from '../../../../shared/pipes/display/display.pipe';
import { WeatherCode } from '../../models/weather';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-weather',
  imports: [ForecastCardComponent, DisplayPipe],
  templateUrl: './forecast-value-weather.component.html',
  styleUrl: './forecast-value-weather.component.scss',
})
export class ForecastValueWeatherComponent extends ForecastValueBaseComponent<WeatherCode> {
  protected readonly weatherCode = WeatherCode;
}
