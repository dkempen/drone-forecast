import { Component, inject } from '@angular/core';
import { Conclusion } from '../../models/forecast';
import { LimitsService } from '../../services/limits/limits.service';

@Component({
  selector: 'app-summary-card',
  imports: [],
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.scss',
})
export class SummaryCardComponent {
  protected readonly summary = inject(LimitsService).summaryConclusion;
  protected readonly type = Conclusion;
}
