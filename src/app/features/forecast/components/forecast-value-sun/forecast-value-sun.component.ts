import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TimeFlowComponent } from '../../../../shared/components/time-flow/time-flow.component';
import { Sun } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-sun',
  imports: [ForecastCardComponent, TranslocoPipe, TimeFlowComponent],
  templateUrl: './forecast-value-sun.component.html',
  styleUrl: './forecast-value-sun.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForecastValueSunComponent extends ForecastValueBaseComponent<Sun> {}
