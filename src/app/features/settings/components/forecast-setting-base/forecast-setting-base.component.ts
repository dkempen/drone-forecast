import { Component, input, output } from '@angular/core';
import { ForecastSettingBase } from '../../models/forecast-settings';

// Intentionally a component: this base is extended by components.
@Component({ template: '' })
export abstract class ForecastSettingBaseComponent<TCardSettings extends ForecastSettingBase> {
  readonly setting = input.required<TCardSettings>();
  readonly valueChange = output<Partial<TCardSettings>>();

  protected update<K extends keyof TCardSettings>(property: K, event: Event): void {
    const value = this.inputValue(event, this.setting()[property]);

    if (value === null) {
      return;
    }

    this.valueChange.emit({ [property]: value } as Partial<TCardSettings>);
  }

  protected id(property: string): string {
    return `${property}-${this.setting().forecast}`;
  }

  protected inputValue(event: Event, currentValue: unknown): string | number | undefined | null {
    const input = event.target as HTMLInputElement;

    if (input.validity.badInput) {
      return null;
    }

    if (input.validity.rangeUnderflow || input.validity.rangeOverflow || input.validity.stepMismatch) {
      input.value = String(currentValue ?? '');
      return null;
    }

    if (input.value === '') {
      return undefined;
    }

    return input.type === 'number' ? input.valueAsNumber : input.value;
  }
}
