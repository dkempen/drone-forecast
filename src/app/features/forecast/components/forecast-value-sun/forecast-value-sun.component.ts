import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Sun } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-sun',
  imports: [ForecastCardComponent, DatePipe, TranslocoPipe],
  templateUrl: './forecast-value-sun.component.html',
  styleUrl: './forecast-value-sun.component.scss',
})
export class ForecastValueSunComponent extends ForecastValueBaseComponent<Sun> {}
