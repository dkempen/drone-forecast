import { Component, input, output } from '@angular/core';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSetting, ForecastSettingBase } from '../../models/forecast-settings';

const thresholdOrder = ['poorLower', 'fairLower', 'fairUpper', 'poorUpper'] as const;

@Component({ template: '' })
export abstract class ForecastSettingBasedComponent<TCardSettings extends ForecastSettingBase> {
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

    if (input.validity.rangeUnderflow || input.validity.rangeOverflow) {
      const currentValue = (this.setting() as unknown as Record<string, unknown>)[property as string];
      input.value = String(currentValue ?? '');
      return;
    }

    const value = input.value === '' ? null : input.type === 'number' ? input.valueAsNumber : input.value;
    this.valueChange.emit({ [property]: value } as Partial<TCardSettings>);
  }

  protected id(property: string): string {
    return `${property}-${this.setting().forecast}`;
  }

  private adjacentThreshold(property: string, direction: -1 | 1): number | undefined {
    let index = thresholdOrder.indexOf(property as (typeof thresholdOrder)[number]) + direction;
    const setting = this.setting() as unknown as Record<string, unknown>;

    while (index >= 0 && index < thresholdOrder.length) {
      const value = setting[thresholdOrder[index]];

      if (typeof value === 'number') {
        return value;
      }

      index += direction;
    }

    return undefined;
  }
}

@Component({
  selector: 'app-forecast-setting-none',
  imports: [],
  templateUrl: './forecast-setting-none.component.html',
  styleUrl: './forecast-setting-none.component.scss',
})
export class ForecastSettingNoneComponent extends ForecastSettingBasedComponent<ForecastSetting> {}
