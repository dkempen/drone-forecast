import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-number',
  imports: [ForecastCardComponent, TranslocoPipe, TextMorphComponent],
  templateUrl: './forecast-value-number.component.html',
  styleUrl: './forecast-value-number.component.scss',
})
export class ForecastValueNumberComponent extends ForecastValueBaseComponent<number | null> {}
