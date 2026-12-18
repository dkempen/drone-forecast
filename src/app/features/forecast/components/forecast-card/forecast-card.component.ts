import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { IconTransitionComponent } from '../../../../shared/components/icon-transition/icon-transition.component';
import { Conclusion, Forecast, ForecastType, ForecastValueType } from '../../models/forecast';

@Component({
  selector: 'app-forecast-card',
  host: { class: 'd-flex h-100' },
  imports: [TranslocoPipe, IconTransitionComponent],
  templateUrl: './forecast-card.component.html',
  styleUrl: './forecast-card.component.scss',
})
export class ForecastCardComponent {
  public readonly card = input.required<{ type: ForecastType }>();
  public readonly icon = input<string | null>();
  public readonly forecast = input.required<Forecast<ForecastValueType> | null>();
  protected readonly type = Conclusion;
}
