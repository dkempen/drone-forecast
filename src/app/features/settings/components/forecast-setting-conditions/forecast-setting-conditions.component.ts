import { Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgMultiLabelTemplateDirective, NgOptionTemplateDirective, NgSelectComponent } from '@ng-select/ng-select';
import { AbbreviatePipe } from '../../../../shared/pipes/abbreviate/abbreviate.pipe';
import { CasePipe } from '../../../../shared/pipes/case/case.pipe';
import { WeatherCode, weatherCodeDisplayNames } from '../../../forecast/models/weather';
import { ForecastSettingConditions } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

@Component({
  selector: 'app-forecast-setting-conditions',
  imports: [
    FormsModule,
    TranslocoPipe,
    NgSelectComponent,
    NgOptionTemplateDirective,
    NgMultiLabelTemplateDirective,
    AbbreviatePipe,
    CasePipe,
  ],
  templateUrl: './forecast-setting-conditions.component.html',
  styleUrl: './forecast-setting-conditions.component.scss',
})
export class ForecastSettingConditionsComponent extends ForecastSettingBaseComponent<ForecastSettingConditions> {
  protected readonly conditionTypes = ['fair', 'poor'] as ConditionType[];
  protected readonly weatherCode = WeatherCode;

  private readonly weatherCodes = Array.from(weatherCodeDisplayNames.keys()).map((key) => Number(key) as WeatherCode);

  protected readonly availableFairWeatherCodes = computed(() => {
    const poor = this.setting().poor ?? [];
    return this.weatherCodes.filter((weatherCode) => !poor.includes(weatherCode));
  });

  protected readonly availablePoorWeatherCodes = computed(() => {
    const fair = this.setting().fair ?? [];
    return this.weatherCodes.filter((weatherCode) => !fair.includes(weatherCode));
  });

  protected availableWeatherCodes(type: ConditionType): WeatherCode[] {
    return type === 'fair' ? this.availableFairWeatherCodes() : this.availablePoorWeatherCodes();
  }

  protected selectedWeatherCodes(type: ConditionType): WeatherCode[] {
    return this.setting()[type] ?? [];
  }

  protected updateCondition(property: ConditionType, values: WeatherCode[]): void {
    this.valueChange.emit({ [property]: values });
  }

  protected getWeatherType(value: WeatherCode): string {
    const weatherType = this.weatherCode[value];

    if (typeof weatherType !== 'string') {
      return '';
    }

    return weatherType.charAt(0).toLowerCase() + weatherType.slice(1);
  }
}

type ConditionType = 'fair' | 'poor';
