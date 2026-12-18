import { Component, computed, inject, input } from '@angular/core';
import { Forecast, ForecastCard, ForecastValueType } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
  host: { class: 'col-6 md:col-4 lg:col-3' },
})
export abstract class ForecastValueBaseComponent<TValue extends ForecastValueType> {
  public readonly card = input.required<ForecastCard>();

  protected readonly forecasts = inject(ForecastService).forecasts;

  protected readonly forecast = computed<Forecast<TValue> | null>(() => {
    const forecasts = this.forecasts();
    return forecasts ? (forecasts[this.card().property] as Forecast<TValue>) : null;
  });

  protected readonly icon = computed<string>(() => {
    const forecast = this.forecast();
    const card = this.card();

    if (!forecast || !card.icons?.size) {
      return card.icon;
    }

    const value = this.getIconValue(forecast.value, card.iconValue);

    return this.getIcon(value, card.icons, card.icon);
  });

  protected round(value: number): number {
    return Math.round(value);
  }

  private getIconValue(value: TValue, property?: string): unknown {
    if (property === undefined) {
      return value;
    }

    if (typeof value !== 'object' || value === null) {
      return undefined;
    }

    return (value as unknown as Record<string, unknown>)[property];
  }

  private getIcon(
    value: unknown,
    icons: ReadonlyMap<number, string> | ReadonlyMap<boolean, string>,
    fallback: string,
  ): string {
    if (typeof value === 'boolean') {
      for (const [threshold, icon] of icons) {
        if (typeof threshold === 'boolean' && threshold === value) {
          return icon;
        }
      }

      return fallback;
    }

    if (typeof value !== 'number') {
      return fallback;
    }

    const roundedValue = this.round(value);
    let selectedIcon: string | undefined;
    let defaultIcon: string | undefined;

    for (const [threshold, icon] of icons) {
      if (typeof threshold !== 'number') {
        continue;
      }

      defaultIcon ??= icon;

      if (roundedValue >= threshold) {
        selectedIcon = icon;
      }
    }

    return selectedIcon ?? defaultIcon ?? fallback;
  }
}
