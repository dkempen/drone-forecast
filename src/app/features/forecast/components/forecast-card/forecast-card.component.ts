import { Component, computed, HostBinding, inject, input } from '@angular/core';
import { Conclusion, ForecastData } from '../../models/forecast';
import { LimitsService } from '../../services/limits/limits.service';

@Component({
  selector: 'app-forecast-card',
  imports: [],
  templateUrl: './forecast-card.component.html',
  styleUrl: './forecast-card.component.scss',
})
export class ForecastCardComponent {
  public readonly data = input.required<ForecastData<any>>();
  public readonly value = input.required<unknown | null>();
  protected readonly conclusion = computed<Conclusion>(() =>
    this.conclusions() ? this.limitsService.conclusionFor(this.data().property) : Conclusion.Unknown
  );
  private readonly limitsService = inject(LimitsService);

  protected readonly conclusions = this.limitsService.conclusions;
  @HostBinding('class') class = 'd-flex h-100';
  protected readonly type = Conclusion;
}
