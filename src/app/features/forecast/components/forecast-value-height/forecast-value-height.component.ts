import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Height } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-height',
  imports: [ForecastCardComponent, TranslocoPipe],
  templateUrl: './forecast-value-height.component.html',
  styleUrl: './forecast-value-height.component.scss',
})
export class ForecastValueHeightComponent extends ForecastValueBaseComponent<Height> {}
