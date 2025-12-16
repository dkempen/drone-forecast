import { Component, computed, HostBinding, inject, input } from '@angular/core';
import { ForecastData } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
})
export abstract class ForecastValueBaseComponent<TValue> {
  public data = input.required<ForecastData<TValue>>();
  protected value = computed<TValue | null>(() =>
    this.forecast.hasValue() ? this.data().value(this.forecast.value()) : null
  );
  @HostBinding('class') class = 'col-6 col-md-4 col-lg-3';
  protected forecast = inject(ForecastService).forecast;
}
