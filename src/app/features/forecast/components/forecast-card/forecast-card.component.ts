import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Conclusion, Forecast, ForecastCard, ForecastValueType } from '../../models/forecast';

@Component({
  selector: 'app-forecast-card',
  host: { class: 'd-flex h-100' },
  imports: [TranslocoPipe],
  templateUrl: './forecast-card.component.html',
  styleUrl: './forecast-card.component.scss',
})
export class ForecastCardComponent {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public readonly card = input.required<ForecastCard<any>>();
  public readonly icon = input<string | null>();
  public readonly forecast = input.required<Forecast<ForecastValueType> | null>();
  protected readonly type = Conclusion;
}
