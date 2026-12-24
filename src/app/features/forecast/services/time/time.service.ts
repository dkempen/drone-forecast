import { computed, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { switchMap, timer } from 'rxjs';
import { LocaleService } from '../../../../core/services/i10n/i10n.service';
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
  private readonly locale = inject(LocaleService).locale;
  private readonly currentTimestamp = signal(Date.now());

  public readonly timezone = computed(
    () => this.weatherService?.weather.data()?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  );

  private readonly dateTimeFormatter = computed(
    () =>
      new Intl.DateTimeFormat(this.locale(), {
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

  public readonly selectedDayTimes = computed(() => {
    this.currentTimestamp();

    return this.getTimesForDay(this.dayNumber());
  });

  public readonly hourNumber = linkedSignal<Date[], number>({
    source: () => this.selectedDayTimes(),
    computation: (times, previous) =>
      previous ? Math.min(previous.value, Math.max(0, times.length - 1)) : this.getCurrentTimeIndex(times, Date.now()),
  });

  public readonly daysAhead = this.settings.select((x) => x.app.forecastDays);

  public readonly dayNumber = linkedSignal<number, number>({
    source: () => this.daysAhead(),
    computation: (daysAhead, previous) => (previous && previous.value < daysAhead ? previous.value : 0),
  });

  public readonly time = computed(() => {
    const times = this.selectedDayTimes();

    return times[this.hourNumber()] ?? times[0] ?? this.getDateForDay(this.dayNumber());
  });

  public readonly currentTimeSelected = computed(() => {
    if (this.dayNumber() !== 0) {
      return false;
    }

    return this.hourNumber() === this.getCurrentTimeIndex(this.selectedDayTimes(), this.currentTimestamp());
  });

  constructor() {
    toObservable(this.timezone)
      .pipe(
        switchMap(() => timer(this.millisecondsUntilNextHour(), 60 * 60 * 1000)),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const followCurrentTime = this.currentTimeSelected();
        const timestamp = Date.now();

        this.currentTimestamp.set(timestamp);

        if (followCurrentTime) {
          this.hourNumber.set(this.getCurrentTimeIndex(this.selectedDayTimes(), timestamp));
        }
      });
  }

  public currentHour(): number {
    return this.getCurrentParts().hour;
  }

  public currentTimeIndex(): number {
    return this.getCurrentTimeIndex(this.getTimesForDay(0), Date.now());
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
    const now = new Date();
    const parts = this.getDateTimeParts(now);

    return Math.max(1, (60 - parts.minute) * 60_000 - parts.second * 1000 - now.getMilliseconds() + 1);
  }

  private getTimesForDay(dayNumber: number): Date[] {
    const targetDate = this.dateKey(this.getDateForDay(dayNumber));
    const forecastTimes = this.weatherService?.weather.data()?.time;
    const times = forecastTimes
      ?.filter((time) => this.dateKey(time) === targetDate)
      .sort((first, second) => first.getTime() - second.getTime());

    if (times?.length) {
      return times;
    }

    const start = this.getDateForDay(dayNumber).getTime();
    const end = this.getDateForDay(dayNumber + 1).getTime();
    const fallbackTimes: Date[] = [];

    for (let timestamp = start; timestamp < end; timestamp += 60 * 60 * 1000) {
      fallbackTimes.push(new Date(timestamp));
    }

    return fallbackTimes;
  }

  private getCurrentTimeIndex(times: Date[], timestamp: number): number {
    let index = 0;

    for (let i = 0; i < times.length; i++) {
      const time = times[i];

      if (time === undefined || time.getTime() > timestamp) {
        break;
      }

      index = i;
    }

    return index;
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
