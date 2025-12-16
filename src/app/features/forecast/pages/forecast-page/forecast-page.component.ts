import { Component } from '@angular/core';
import { ForecastCardsComponent } from '../../components/forecast-cards/forecast-cards.component';
import { SummaryCardComponent } from '../../components/summary-card/summary-card.component';

@Component({
  selector: 'app-forecast-page',
  imports: [SummaryCardComponent, ForecastCardsComponent],
  templateUrl: './forecast-page.component.html',
  styleUrl: './forecast-page.component.scss',
})
export class ForecastPageComponent {
  // private test = inject(WeatherService).forecast.value();
  // private test = inject(LocationService).currentLocation();
}
