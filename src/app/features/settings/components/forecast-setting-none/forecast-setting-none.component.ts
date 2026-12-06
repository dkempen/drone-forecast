import { Component, input, output } from '@angular/core';
import { ForecastSetting, ForecastSettingBase } from '../../models/forecast-settings';

@Component({ template: '' })
export abstract class ForecastSettingBasedComponent<TCardSettings extends ForecastSettingBase> {
  readonly setting = input.required<TCardSettings>();
  readonly valueChange = output<Partial<TCardSettings>>();

  protected update<K extends keyof TCardSettings>(property: K, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value === '' ? null : input.type === 'number' ? input.valueAsNumber : input.value;
    this.valueChange.emit({ [property]: value } as Partial<TCardSettings>);
  }

  protected id(property: string): string {
    return `${property}-${this.setting().forecast}`;
  }
}

@Component({
  selector: 'app-forecast-setting-none',
  imports: [],
  templateUrl: './forecast-setting-none.component.html',
  styleUrl: './forecast-setting-none.component.scss',
})
export class ForecastSettingNoneComponent extends ForecastSettingBasedComponent<ForecastSetting> {}
