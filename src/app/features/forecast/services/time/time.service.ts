import { computed, effect, Injectable, signal } from '@angular/core';
import { filter, timer } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TimeService {
  public readonly hourNumber = signal(new Date().getHours());
  public readonly dayNumber = signal(0);
  private readonly currentTimeSelected = signal(false);
  public readonly time = computed(() => new Date(new Date().setHours(this.hourNumber(), 0, 0, 0)));

  constructor() {
    const nextHour = new Date();
    nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
    const msUntilNextHour = nextHour.getTime() - new Date().getTime();
    const hourInMs = 60 * 60 * 1000;

    timer(msUntilNextHour, hourInMs)
      .pipe(filter(() => this.currentTimeSelected()))
      .subscribe(() => this.hourNumber.set(new Date().getHours()));

    effect(() => this.currentTimeSelected.set(new Date().getHours() === this.hourNumber()));
  }
}
