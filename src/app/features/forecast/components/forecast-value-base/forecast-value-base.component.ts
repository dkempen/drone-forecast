import { Component, computed, inject, input } from '@angular/core';
import { ASSESSMENT_ALTITUDES, AssessmentAltitude } from '../../../settings/models/app-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { AltitudeValues, Forecast, ForecastCard, ForecastValueType } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';

// Intentionally a component: this base is extended by components.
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

  protected getAltitudeValue(value: AltitudeValues, altitude: AssessmentAltitude): number | null {
    if (typeof value !== 'object' || value === null) {
      return null;
    }

    if ('at2m' in value) {
      return altitude === 10 ? value.at2m : altitude === 80 ? value.at80m : value.at120m;
    }

    return value[`at${altitude}m`];
  }

  protected getAssessmentAltitudeLabel(): string {
    const altitude = this.assessmentAltitude();

    return this.card().property === 'temperature' && altitude === 10 ? '2m' : `${altitude}m`;
  }

  private getIconValue(value: TValue, property?: string): unknown {
    if (property === undefined) {
      return value;
    }

    // Both the legacy at10m configuration and assessmentAltitude mean the selected height.
    if ((property === 'at10m' || property === 'assessmentAltitude') && this.isAltitudeValues(value)) {
      return this.getAltitudeValue(value, this.assessmentAltitude());
    }

    if (typeof value !== 'object' || value === null) {
      return undefined;
    }

    return (value as unknown as Record<string, unknown>)[property];
  }

  private isAltitudeValues(value: unknown): value is AltitudeValues {
    return (
      typeof value === 'object' &&
      value !== null &&
      'at80m' in value &&
      'at120m' in value &&
      ('at10m' in value || 'at2m' in value)
    );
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
