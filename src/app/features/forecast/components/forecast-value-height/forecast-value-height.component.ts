import { Component } from '@angular/core';
import { HeightValue } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-height',
  imports: [ForecastCardComponent],
  templateUrl: './forecast-value-height.component.html',
  styleUrl: './forecast-value-height.component.scss',
})
export class ForecastValueHeightComponent extends ForecastValueBaseComponent<HeightValue> {}
