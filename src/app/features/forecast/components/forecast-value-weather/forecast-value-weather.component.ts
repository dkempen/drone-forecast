import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { WeatherCode } from '../../models/weather';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-weather',
  imports: [ForecastCardComponent, TranslocoPipe, TextMorphComponent],
  templateUrl: './forecast-value-weather.component.html',
  styleUrl: './forecast-value-weather.component.scss',
})
export class ForecastValueWeatherComponent extends ForecastValueBaseComponent<WeatherCode | null> {
  protected getWeatherType(value: WeatherCode | null): string | null {
    if (value === null) {
      return null;
    }

    const name = WeatherCode[value];

    if (typeof name !== 'string') {
      return null;
    }

    return name.charAt(0).toLowerCase() + name.slice(1);
  }

  protected getFontSizeClass(code: string): string {
    if (code.length > 18) return 'fs-md';
    if (code.length > 13) return 'fs-lg';
    if (code.length > 12) return 'fs-xl';
    if (code.length > 11) return 'fs-2xl';
    return 'fs-3xl';
  }
}
