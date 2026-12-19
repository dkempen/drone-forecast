import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { Height } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastAltitudeValuesComponent } from '../forecast-altitude-values/forecast-altitude-values.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-height',
  imports: [ForecastCardComponent, ForecastAltitudeValuesComponent, TranslocoPipe, TextMorphComponent],
  templateUrl: './forecast-value-height.component.html',
  styleUrl: './forecast-value-height.component.scss',
})
export class ForecastValueHeightComponent extends ForecastValueBaseComponent<Height> {}
