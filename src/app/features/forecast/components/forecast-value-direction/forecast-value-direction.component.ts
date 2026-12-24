import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { translateSignal, TranslocoPipe } from '@jsverse/transloco';
import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { AssessmentAltitude } from '../../../settings/models/app-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Height } from '../../models/forecast';
import { ForecastAltitudeValuesComponent } from '../forecast-altitude-values/forecast-altitude-values.component';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-direction',
  imports: [ForecastCardComponent, ForecastAltitudeValuesComponent, TranslocoPipe, TextMorphComponent],
  templateUrl: './forecast-value-direction.component.html',
  styleUrl: './forecast-value-direction.component.scss',
})
export class ForecastValueDirectionComponent extends ForecastValueBaseComponent<Height> {
  protected readonly north = translateSignal('cardinalDirection.north');
  protected readonly south = translateSignal('cardinalDirection.south');
  protected readonly east = translateSignal('cardinalDirection.east');
  protected readonly west = translateSignal('cardinalDirection.west');

  protected readonly direction = computed(() => {
    const forecast = this.forecast();

    return forecast ? this.getAltitudeValue(forecast.value, this.assessmentAltitude()) : null;
  });

  protected readonly cardinalDirection = computed<string>(() => {
    const direction = this.direction();

    if (direction === null) {
      return '';
    }

    const directions = [
      this.north(),
      this.north() + this.east(),
      this.east(),
      this.south() + this.east(),
      this.south(),
      this.south() + this.west(),
      this.west(),
      this.north() + this.west(),
    ];

    const sectorSize = 360 / directions.length;
    const index = Math.floor((direction + sectorSize / 2) / sectorSize) % directions.length;

    return directions[index] ?? '';
  });

  protected readonly angle = signal(0);
  protected readonly animate = inject(SettingsService).select((x) => x.app.animations);
  protected readonly hasDirectionChanged = signal(false);

  protected readonly otherAngles = signal<Record<AssessmentAltitude, number>>({
    10: 0,
    80: 0,
    120: 0,
  });

  protected readonly changedOtherDirections = signal<ReadonlySet<AssessmentAltitude>>(new Set());

  private hasInitialDirection = false;
  private visibleOtherDirections = new Set<AssessmentAltitude>();

  constructor() {
    super();

    effect(() => {
      const to = this.direction();

      if (to === null) {
        return;
      }

      const from = untracked(() => this.angle());

      if (!this.hasInitialDirection) {
        this.angle.set(to);
        this.hasInitialDirection = true;
        return;
      }

      const next = this.getShortestRotation(from, to);

      if (next === from) {
        return;
      }

      this.angle.set(next);
      this.hasDirectionChanged.set(true);
    });

    effect(() => {
      const forecast = this.forecast();
      const altitudes = this.otherAltitudes();

      if (!forecast) {
        return;
      }

      const angles = { ...untracked(() => this.otherAngles()) };
      const changed = new Set(untracked(() => this.changedOtherDirections()));
      const visible = new Set<AssessmentAltitude>();

      for (const altitude of altitudes) {
        const to = this.getAltitudeValue(forecast.value, altitude);

        if (to === null) {
          continue;
        }

        visible.add(altitude);

        if (!this.visibleOtherDirections.has(altitude)) {
          angles[altitude] = to;
          changed.delete(altitude);
          continue;
        }

        const from = angles[altitude];
        const next = this.getShortestRotation(from, to);

        if (next === from) {
          continue;
        }

        angles[altitude] = next;
        changed.add(altitude);
      }

      this.visibleOtherDirections = visible;
      this.otherAngles.set(angles);
      this.changedOtherDirections.set(changed);
    });
  }

  private getShortestRotation(from: number, to: number): number {
    return from + ((((to - from) % 360) + 540) % 360) - 180;
  }
}
