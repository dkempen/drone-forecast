import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { translateSignal, TranslocoPipe } from '@jsverse/transloco';
import { NumberFlowComponent } from '../../../../shared/components/number-flow/number-flow.component';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Height } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-direction',
  imports: [ForecastCardComponent, TranslocoPipe, NumberFlowComponent],
  templateUrl: './forecast-value-direction.component.html',
  styleUrl: './forecast-value-direction.component.scss',
})
export class ForecastValueDirectionComponent extends ForecastValueBaseComponent<Height> {
  protected readonly north = translateSignal('cardinalDirection.north');
  protected readonly south = translateSignal('cardinalDirection.south');
  protected readonly east = translateSignal('cardinalDirection.east');
  protected readonly west = translateSignal('cardinalDirection.west');

  protected readonly cardinalDirection = computed<string>(() => {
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
    const index = Math.floor((this.forecast()!.value.at10m + sectorSize / 2) / sectorSize) % directions.length;
    return directions[index];
  });

  protected readonly angle = signal(0);
  protected readonly animate = inject(SettingsService).get((x) => x.app.animations);

  constructor() {
    super();
    // Take the shortest path for arrow animation
    effect(() => {
      const from = untracked(() => this.angle());
      const to = this.forecast()?.value.at10m ?? 0;
      return this.angle.set(from + ((((to - from) % 360) + 540) % 360) - 180);
    });
  }
}
