import { Component, input } from '@angular/core';
import { Conclusion, ForecastData } from '../../models/forecast';

@Component({
  selector: 'app-forecast-card',
  imports: [],
  templateUrl: './forecast-card.component.html',
  styleUrl: './forecast-card.component.scss',
})
export class ForecastCardComponent {
  public data = input.required<ForecastData<any>>();
  protected type = Conclusion;
}
