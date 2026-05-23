import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Conclusion } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  selector: 'app-summary-card',
  imports: [TranslocoPipe],
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.scss',
})
export class SummaryCardComponent {
  protected readonly conclusion = inject(ForecastService).conclusion;
  protected readonly type = Conclusion;
}
