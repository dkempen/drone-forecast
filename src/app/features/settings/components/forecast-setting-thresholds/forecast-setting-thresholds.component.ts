import { Component } from '@angular/core';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingThresholds, ThresholdDirection, ThresholdLevel } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

const thresholdOrder = [
  { direction: 'lower', level: 'poor' },
  { direction: 'lower', level: 'fair' },
  { direction: 'upper', level: 'fair' },
  { direction: 'upper', level: 'poor' },
] as const satisfies readonly { direction: ThresholdDirection; level: ThresholdLevel }[];

interface ThresholdColumn {
  id: string;
  direction: ThresholdDirection;
  level: ThresholdLevel;
  conclusion: 'fair' | 'poor';
}

@Component({
  selector: 'app-forecast-setting-thresholds',
  imports: [],
  templateUrl: './forecast-setting-thresholds.component.html',
  styleUrl: './forecast-setting-thresholds.component.scss',
})
export class ForecastSettingThresholdsComponent extends ForecastSettingBaseComponent<ForecastSettingThresholds> {
  protected readonly columns: ThresholdColumn[] = [
    { id: 'fair-lower', direction: 'lower', level: 'fair', conclusion: 'fair' },
    { id: 'fair-upper', direction: 'upper', level: 'fair', conclusion: 'fair' },
    { id: 'poor-lower', direction: 'lower', level: 'poor', conclusion: 'poor' },
    { id: 'poor-upper', direction: 'upper', level: 'poor', conclusion: 'poor' },
  ];

  protected get min(): number | null {
    return this.setting().forecast === ForecastType.Temperature ? null : 0;
  }

  protected minFor(direction: ThresholdDirection, level: ThresholdLevel): number | null {
    const previous = this.adjacentThreshold(direction, level, -1);

    if (previous === undefined) {
      return this.min;
    }

    return this.min === null ? previous : Math.max(previous, this.min);
  }

  protected maxFor(direction: ThresholdDirection, level: ThresholdLevel): number | null {
    return this.adjacentThreshold(direction, level, 1) ?? null;
  }

  protected updateThreshold(direction: ThresholdDirection, level: ThresholdLevel, event: Event): void {
    const thresholds = this.setting().thresholds;
    const values = { ...thresholds[direction] };
    const value = this.inputValue(event, values[level]);

    if (value === null) {
      return;
    }

    if (value === undefined) {
      delete values[level];
    } else {
      values[level] = value as number;
    }

    this.valueChange.emit({
      thresholds: {
        ...thresholds,
        [direction]: values,
      },
    });
  }

  private adjacentThreshold(direction: ThresholdDirection, level: ThresholdLevel, offset: -1 | 1): number | undefined {
    const index = thresholdOrder.findIndex(
      (threshold) => threshold.direction === direction && threshold.level === level,
    );

    if (index < 0) {
      return undefined;
    }

    for (let current = index + offset; current >= 0 && current < thresholdOrder.length; current += offset) {
      const threshold = thresholdOrder[current];

      if (!threshold) {
        return undefined;
      }

      const value = this.setting().thresholds[threshold.direction]?.[threshold.level];

      if (typeof value === 'number') {
        return value;
      }
    }

    return undefined;
  }
}
