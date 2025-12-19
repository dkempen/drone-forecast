import { Component } from '@angular/core';
import { NumberFlowComponent } from '../../../../shared/components/number-flow/number-flow.component';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value',
  imports: [ForecastCardComponent, NumberFlowComponent],
  templateUrl: './forecast-value-number.component.html',
  styleUrl: './forecast-value-number.component.scss',
})
export class ForecastValueNumberComponent extends ForecastValueBaseComponent<number> {}
