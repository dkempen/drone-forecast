import { Component, computed, HostBinding, inject, input } from '@angular/core';
import { Forecast, ForecastCard } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
})
export abstract class ForecastValueBaseComponent<TValue> {
  public readonly card = input.required<ForecastCard<TValue>>();
  @HostBinding('class') class = 'col-6 col-md-4 col-lg-3';
  protected readonly forecast = computed<Forecast<TValue> | null>(() =>
    this.forecasts() ? (this.forecasts()![this.card().property] as Forecast<TValue>) : null
  );
  protected readonly forecasts = inject(ForecastService).forecasts;

  protected round(value: number): number {
    return Math.round(value);
  }
}
