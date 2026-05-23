import { Component, computed } from '@angular/core';
import { translateSignal, TranslocoPipe } from '@jsverse/transloco';
import { Height } from '../../models/forecast';
import { ForecastCardComponent } from '../forecast-card/forecast-card.component';
import { ForecastValueBaseComponent } from '../forecast-value-base/forecast-value-base.component';

@Component({
  selector: 'app-forecast-value-direction',
  imports: [ForecastCardComponent, TranslocoPipe],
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
}
