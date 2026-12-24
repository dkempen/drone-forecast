import { computed, effect, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { filter, switchMap, timer } from 'rxjs';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { WeatherService } from '../weather/weather.service';

interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

@Injectable({
  providedIn: 'root',
})
export class TimeService {
  private readonly weatherService = inject(WeatherService, { optional: true });
  private readonly settings = inject(SettingsService);

  public readonly timezone = computed(
    () => this.weatherService?.weather.value()?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  );

  private readonly dateTimeFormatter = computed(
    () =>
      new Intl.DateTimeFormat('en-CA', {
        timeZone: this.timezone(),
        calendar: 'gregory',
        numberingSystem: 'latn',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }),
  );

  public readonly hourNumber = linkedSignal(() => this.currentHour());
  public readonly daysAhead = this.settings.select((x) => x.app.forecastDays);
  public readonly dayNumber = signal(0);

  public readonly time = computed(() => this.getDateForDay(this.dayNumber(), this.hourNumber()));
  public readonly currentTimeSelected = computed(
    () => this.dayNumber() === 0 && this.hourNumber() === this.currentHour(),
  );

  constructor() {
    toObservable(this.timezone)
      .pipe(
        switchMap(() => timer(this.millisecondsUntilNextHour(), 60 * 60 * 1000)),
        takeUntilDestroyed(),
        filter(() => this.currentTimeSelected()),
      )
      .subscribe(() => this.hourNumber.set(this.currentHour()));

    effect(() => {
      if (this.dayNumber() >= this.daysAhead()) {
        this.dayNumber.set(0);
      }
    });
  }

  public currentHour(): number {
    return this.getCurrentParts().hour;
  }

  /**
   * Returns a calendar date represented in the device's local timezone.
   * This is intended for date-only display, not forecast timestamp selection.
   */
  public getCalendarDateForDay(dayNumber: number): Date {
    const parts = this.getCurrentParts();

    return new Date(parts.year, parts.month - 1, parts.day + dayNumber);
  }

  /**
   * Returns the actual instant for an hour in the destination's timezone.
   */
  public getDateForDay(dayNumber: number, hour = 0): Date {
    const parts = this.getCurrentParts();
    const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + dayNumber));

    return this.toInstant({
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      hour,
      minute: 0,
      second: 0,
    });
  }

  public dateKey(date: Date): string {
    const parts = this.getDateTimeParts(date);

    return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
  }

  public millisecondsUntilNextDay(): number {
    return this.getDateForDay(1).getTime() - Date.now();
  }

  private millisecondsUntilNextHour(): number {
    const date = this.getDateForDay(0, this.currentHour() + 1);

    return Math.max(1, date.getTime() - Date.now() + 1);
  }

  private getCurrentParts(): DateTimeParts {
    return this.getDateTimeParts(new Date());
  }

  private getDateTimeParts(date: Date): DateTimeParts {
    const parts = this.dateTimeFormatter().formatToParts(date);
    const get = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find((part) => part.type === type)?.value);

    return {
      year: get('year'),
      month: get('month'),
      day: get('day'),
      hour: get('hour'),
      minute: get('minute'),
      second: get('second'),
    };
  }

  private toInstant(parts: DateTimeParts): Date {
    const target = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    let timestamp = target;

    for (let iteration = 0; iteration < 2; iteration++) {
      const actual = this.getDateTimeParts(new Date(timestamp));
      const represented = Date.UTC(
        actual.year,
        actual.month - 1,
        actual.day,
        actual.hour,
        actual.minute,
        actual.second,
      );

      timestamp += target - represented;
    }

    return new Date(timestamp);
  }
}
