import { Component } from '@angular/core';
import { NumberFlowComponent } from '../../../../shared/components/number-flow/number-flow.component';
import { HeightValue } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-height',
  imports: [ForecastCardComponent, NumberFlowComponent],
  templateUrl: './forecast-value-height.component.html',
  styleUrl: './forecast-value-height.component.scss',
})
export class ForecastValueHeightComponent extends ForecastValueBaseComponent<HeightValue> {}
