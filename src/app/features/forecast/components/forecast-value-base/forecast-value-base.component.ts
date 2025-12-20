import { Component, computed, HostBinding, inject, input } from '@angular/core';
import { ForecastData } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
})
export abstract class ForecastValueBaseComponent<TValue> {
  public readonly data = input.required<ForecastData<TValue>>();
  @HostBinding('class') class = 'col-6 col-md-4 col-lg-3';
  protected readonly value = computed<TValue | null>(() =>
    this.forecast() ? (this.forecast()![this.data().property] as TValue) : null
  );
  protected readonly forecast = inject(ForecastService).forecast;

  protected round(value: number): number {
    return Math.round(value);
  }
}
