import { Component, computed, inject, input } from '@angular/core';
import { Forecast, ForecastCard, ForecastValueType } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
  host: { class: 'col-6 md:col-4 lg:col-3' },
})
export abstract class ForecastValueBaseComponent<TValue extends ForecastValueType> {
  public readonly card = input.required<ForecastCard<TValue>>();

  protected readonly forecasts = inject(ForecastService).forecasts;

  protected readonly forecast = computed<Forecast<TValue> | null>(() => {
    const forecasts = this.forecasts();
    return forecasts ? (forecasts[this.card().property] as Forecast<TValue>) : null;
  });

  protected readonly icon = computed<string>(() => {
    const card = this.card();
    const forecast = this.forecast();
    const icons = card.icons;

    if (!forecast || !icons?.size) {
      return card.icon;
    }

    const value = card.iconValue === undefined ? forecast.value : forecast.value[card.iconValue];

    if (typeof value === 'boolean') {
      for (const [threshold, icon] of icons) {
        if (typeof threshold === 'boolean' && threshold === value) {
          return icon;
        }
      }
    }

    if (typeof value === 'number') {
      const roundedValue = this.round(value);
      let selectedIcon: string | null = null;

      for (const [threshold, icon] of icons) {
        if (typeof threshold === 'number' && roundedValue >= threshold) {
          selectedIcon = icon;
        }
      }

      return selectedIcon ?? icons.values().next().value ?? card.icon;
    }

    return card.icon;
  });

  protected round(value: number): number {
    return Math.round(value);
  }
}
