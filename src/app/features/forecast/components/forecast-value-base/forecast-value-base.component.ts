import { Component, computed, HostBinding, inject, input } from '@angular/core';
import { Forecast, ForecastCard, ForecastValueType } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
})
export abstract class ForecastValueBaseComponent<TValue extends ForecastValueType> {
  public readonly card = input.required<ForecastCard<TValue>>();
  @HostBinding('class') class = 'col-6 col-md-4 col-lg-3';
  protected readonly forecast = computed<Forecast<TValue> | null>(() =>
    this.forecasts() ? (this.forecasts()![this.card().property] as Forecast<TValue>) : null,
  );
  protected readonly forecasts = inject(ForecastService).forecasts;
  protected readonly icon = computed<string>(() => {
    const icons = this.card().icons!;
    const forecast = this.forecast();
    if (!forecast || !icons) return this.card().icon;

    const value = this.card().iconValue === undefined ? forecast.value : forecast.value[this.card().iconValue!];

    if (typeof value === 'boolean') {
      for (const [threshold, icon] of icons) {
        if (typeof threshold === 'boolean' && threshold === value) return icon;
      }
    }

    if (typeof value === 'number') {
      let selectedIcon: string | null = null;
      for (const [threshold, icon] of icons) {
        if (typeof threshold === 'number' && this.round(value) >= threshold) {
          selectedIcon = icon;
        }
      }
      return selectedIcon ?? icons.values().next().value!;
    }

    return this.card().icon;
  });

  protected round(value: number): number {
    return Math.round(value);
  }
}
