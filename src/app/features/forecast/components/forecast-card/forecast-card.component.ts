import { Component, HostBinding, input } from '@angular/core';
import { Conclusion, Forecast, ForecastCard } from '../../models/forecast';

@Component({
  selector: 'app-forecast-card',
  imports: [],
  templateUrl: './forecast-card.component.html',
  styleUrl: './forecast-card.component.scss',
})
export class ForecastCardComponent {
  public readonly card = input.required<ForecastCard<any>>();
  public readonly forecast = input.required<Forecast<unknown> | null>();
  @HostBinding('class') class = 'd-flex h-100';
  protected readonly type = Conclusion;
}
