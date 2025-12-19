import { Component, HostBinding, input } from '@angular/core';
import { Conclusion, ForecastData } from '../../models/forecast';

@Component({
  selector: 'app-forecast-card',
  imports: [],
  templateUrl: './forecast-card.component.html',
  styleUrl: './forecast-card.component.scss',
})
export class ForecastCardComponent {
  public data = input.required<ForecastData<any>>();
  public value = input.required<unknown | null>();
  @HostBinding('class') class = 'd-flex h-100';
  protected type = Conclusion;
}
