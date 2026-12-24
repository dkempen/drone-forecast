import { Component, input, output } from '@angular/core';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingBase } from '../../models/forecast-settings';

const thresholdOrder = ['poorLower', 'fairLower', 'fairUpper', 'poorUpper'] as const;

@Component({ template: '' })
export abstract class ForecastSettingBaseComponent<TCardSettings extends ForecastSettingBase> {
  readonly setting = input.required<TCardSettings>();
  readonly valueChange = output<Partial<TCardSettings>>();

  protected get min(): number | null {
    return this.setting().forecast === ForecastType.Temperature ? null : 0;
  }

  protected minFor(property: string): number | null {
    const previous = this.adjacentThreshold(property, -1);

    if (previous === undefined) {
      return this.min;
    }

    return this.min === null ? previous : Math.max(previous, this.min);
  }

  protected maxFor(property: string): number | null {
    return this.adjacentThreshold(property, 1) ?? null;
  }

  protected update<K extends keyof TCardSettings>(property: K, event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.validity.rangeUnderflow || input.validity.rangeOverflow || input.validity.stepMismatch) {
      const currentValue = (this.setting() as unknown as Record<string, unknown>)[property as string];
      input.value = String(currentValue ?? '');
      return;
    }

    const value = input.value === '' ? undefined : input.type === 'number' ? input.valueAsNumber : input.value;
    this.valueChange.emit({ [property]: value } as Partial<TCardSettings>);
  }

  protected id(property: string): string {
    return `${property}-${this.setting().forecast}`;
  }

  private adjacentThreshold(property: string, direction: -1 | 1): number | undefined {
    let index = thresholdOrder.indexOf(property as (typeof thresholdOrder)[number]) + direction;
    const setting = this.setting() as unknown as Record<string, unknown>;

    while (index >= 0 && index < thresholdOrder.length) {
      const key = thresholdOrder[index];

      if (key === undefined) {
        return undefined;
      }

      const value = setting[key];

      if (typeof value === 'number') {
        return value;
      }

      index += direction;
    }

    return undefined;
  }
}
