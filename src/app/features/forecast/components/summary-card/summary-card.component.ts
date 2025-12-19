import { Component, computed, inject } from '@angular/core';
import { Conclusion } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  selector: 'app-summary-card',
  imports: [],
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.scss',
})
export class SummaryCardComponent {
  protected readonly summary = computed(() => {
    const type = Object.values(Conclusion);
    return this.forecastService
      .cards()
      ?.map((x) => x.conclusion)
      .sort((a, b) => {
        return type.indexOf(b) - type.indexOf(a);
      })[0];
  });
  protected readonly type = Conclusion;

  private readonly forecastService = inject(ForecastService);
}
