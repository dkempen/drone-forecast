import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, timer } from 'rxjs';
import { SettingsService } from '../../../settings/services/settings/settings.service';

@Injectable({
  providedIn: 'root',
})
export class TimeService {
  public readonly hourNumber = signal(new Date().getHours());
  public readonly dayNumber = signal(0);
  public readonly daysAhead = inject(SettingsService).select((x) => x.app.forecastDays);
  public readonly time = computed(() => {
    const time = new Date(new Date().setHours(this.hourNumber(), 0, 0, 0));
    time.setDate(time.getDate() + this.dayNumber());
    return time;
  });
  public readonly currentTimeSelected = signal(true);

  constructor() {
    const nextHour = new Date();
    nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
    const msUntilNextHour = nextHour.getTime() - new Date().getTime() + 1;
    const hourInMs = 60 * 60 * 1000;

    timer(msUntilNextHour, hourInMs)
      .pipe(
        takeUntilDestroyed(),
        // A manually selected hour intentionally disables automatic clock updates until the user selects Now.
        filter(() => this.currentTimeSelected()),
      )
      .subscribe(() => this.hourNumber.set(new Date().getHours()));

    effect(() => this.currentTimeSelected.set(this.dayNumber() === 0 && new Date().getHours() === this.hourNumber()));
    effect(() => (this.dayNumber() >= this.daysAhead() ? this.dayNumber.set(0) : null));
  }
}
