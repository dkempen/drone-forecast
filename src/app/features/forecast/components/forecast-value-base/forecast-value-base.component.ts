import { Component, computed, inject, input } from '@angular/core';
import { ASSESSMENT_ALTITUDES, AssessmentAltitude } from '../../../settings/models/app-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Forecast, ForecastCard, ForecastValueType, Height } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  template: '',
  host: { class: 'col-6 md:col-4 lg:col-3' },
})
export abstract class ForecastValueBaseComponent<TValue extends ForecastValueType> {
  public readonly card = input.required<ForecastCard>();

  protected readonly forecasts = inject(ForecastService).forecasts;
  protected readonly assessmentAltitude = inject(SettingsService).select((x) => x.app.assessmentAltitude);
  protected readonly otherAltitudes = computed(() =>
    ASSESSMENT_ALTITUDES.filter((altitude) => altitude !== this.assessmentAltitude()),
  );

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

  protected getAltitudeValue(value: Height, altitude: AssessmentAltitude): number | null {
    return value[`at${altitude}m`];
  }

  private getIconValue(value: TValue, property?: string): unknown {
    if (property === undefined) {
      return value;
    }

    if (property === 'at10m' && this.isHeight(value)) {
      return this.getAltitudeValue(value, this.assessmentAltitude());
    }

    if (typeof value !== 'object' || value === null) {
      return undefined;
    }

    return (value as unknown as Record<string, unknown>)[property];
  }

  private isHeight(value: unknown): value is Height {
    return typeof value === 'object' && value !== null && 'at10m' in value && 'at80m' in value && 'at120m' in value;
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
