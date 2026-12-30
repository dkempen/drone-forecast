import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, translateSignal } from '@jsverse/transloco';
import { map, timer } from 'rxjs';
import { WeatherService } from '../../services/weather/weather.service';

@Component({
  selector: 'app-forecast-data-status',
  imports: [TranslocoPipe],
  templateUrl: './forecast-data-status.component.html',
  styleUrl: './forecast-data-status.component.scss',
})
export class ForecastDataStatusComponent {
  private readonly weatherService = inject(WeatherService);

  protected readonly weather = this.weatherService.weather;
  protected readonly hasLocation = this.weatherService.hasLocation;

  protected readonly isLoading = computed(() => !this.hasLocation() || this.weather.isPending());
  protected readonly isLive = computed(() => this.weather.data() !== undefined && !this.weather.isError());
  protected readonly status = computed(() => (this.isLoading() ? 'loading' : this.isLive() ? 'live' : 'error'));

  protected readonly now = toSignal(timer(60_000 - (Date.now() % 60_000), 60_000).pipe(map(() => Date.now())), {
    initialValue: Date.now(),
  });

  private readonly unitDayShort = translateSignal('time.dayShort');
  private readonly unitHourShort = translateSignal('time.hourShort');
  private readonly unitMinuteShort = translateSignal('time.minuteShort');

  protected readonly forecastAgeMinutes = computed(() => {
    const updatedAt = this.weatherService.lastUpdated();
    return updatedAt === null ? null : Math.max(0, Math.floor((this.now() - updatedAt.getTime()) / 60_000));
  });

  protected readonly forecastAge = computed(() => {
    const minutes = this.forecastAgeMinutes();
    if (minutes === null) return null;

    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days) return `${days}${this.unitDayShort()}`;
    return hours ? `${hours}${this.unitHourShort()}` : `${minutes}${this.unitMinuteShort()}`;
  });

  protected refreshForecast(): void {
    if (this.hasLocation()) {
      this.weatherService.refresh();
    }
  }
}
