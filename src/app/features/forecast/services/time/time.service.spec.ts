import { computed, signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { LocaleService } from '../../../../core/services/i10n/i10n.service';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { WeatherService } from '../weather/weather.service';
import { TimeService } from './time.service';

describe('TimeService', () => {
  let service: TimeService;
  let settingsService: SettingsService;
  let weatherTimezone: WritableSignal<string>;
  let weatherTimes: WritableSignal<Date[]>;
  let locale: WritableSignal<string>;

  const createHourlyTimes = (start: string, count: number): Date[] => {
    const timestamp = new Date(start).getTime();

    return Array.from({ length: count }, (_, index) => new Date(timestamp + index * 60 * 60 * 1000));
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 10, 30));

    weatherTimezone = signal(Intl.DateTimeFormat().resolvedOptions().timeZone);
    weatherTimes = signal(Array.from({ length: 7 * 24 }, (_, hour) => new Date(2026, 5, 15, hour)));
    locale = signal('en-US');

    TestBed.configureTestingModule({
      providers: [
        {
          provide: WeatherService,
          useValue: {
            weather: {
              data: computed(() => ({ timezone: weatherTimezone(), time: weatherTimes() })),
            },
          },
        },
        {
          provide: LocaleService,
          useValue: { locale: locale.asReadonly() },
        },
      ],
    });

    service = TestBed.inject(TimeService);
    settingsService = TestBed.inject(SettingsService);
    TestBed.tick();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('initializes the selected time to the current forecast hour', () => {
    expect(service.hourNumber()).toBe(10);
    expect(service.dayNumber()).toBe(0);
    expect(service.time()).toEqual(new Date(2026, 5, 15, 10));
    expect(service.currentTimeSelected()).toBe(true);
  });

  it('calculates the selected time when the hour or day changes', () => {
    service.hourNumber.set(14);
    service.dayNumber.set(2);

    expect(service.time()).toEqual(new Date(2026, 5, 17, 14));
  });

  it('uses the destination calendar date when it differs from the device date', () => {
    vi.setSystemTime(new Date('2026-12-22T11:30:00.000Z'));
    weatherTimezone.set('Pacific/Auckland');
    TestBed.tick();

    expect(service.currentHour()).toBe(0);
    expect(service.getCalendarDateForDay(0)).toEqual(new Date(2026, 11, 23));
    expect(service.getDateForDay(0)).toEqual(new Date('2026-12-22T11:00:00.000Z'));
  });

  it('uses Gregorian date parts and Latin digits for date keys', () => {
    weatherTimezone.set('Asia/Bangkok');
    TestBed.tick();

    expect(service.dateKey(new Date('2026-01-01T17:00:00.000Z'))).toBe('2026-01-02');
  });

  it('uses the actual 23 forecast hours on the spring DST transition', () => {
    vi.setSystemTime(new Date('2026-03-29T00:30:00.000Z'));
    weatherTimezone.set('Europe/Amsterdam');
    weatherTimes.set(createHourlyTimes('2026-03-28T23:00:00.000Z', 23));
    TestBed.tick();

    const times = service.selectedDayTimes();

    expect(times).toHaveLength(23);
    expect(times[1]).toEqual(new Date('2026-03-29T00:00:00.000Z'));
    expect(times[2]).toEqual(new Date('2026-03-29T01:00:00.000Z'));
    expect(service.currentTimeIndex()).toBe(1);
  });

  it('uses 23 actual hours when fallback times are needed on the spring DST transition', () => {
    vi.setSystemTime(new Date('2026-03-29T00:30:00.000Z'));
    weatherTimezone.set('Europe/Amsterdam');
    weatherTimes.set([]);
    TestBed.tick();

    const times = service.selectedDayTimes();

    expect(times).toHaveLength(23);
    expect(times[0]).toEqual(new Date('2026-03-28T23:00:00.000Z'));
    expect(times[22]).toEqual(new Date('2026-03-29T21:00:00.000Z'));
  });

  it('keeps both occurrences of the repeated autumn hour selectable', () => {
    vi.setSystemTime(new Date('2026-10-25T01:30:00.000Z'));
    weatherTimezone.set('Europe/Amsterdam');
    weatherTimes.set(createHourlyTimes('2026-10-24T22:00:00.000Z', 25));
    TestBed.tick();

    const times = service.selectedDayTimes();

    expect(times).toHaveLength(25);
    expect(times[2]).toEqual(new Date('2026-10-25T00:00:00.000Z'));
    expect(times[3]).toEqual(new Date('2026-10-25T01:00:00.000Z'));
    expect(service.dateKey(times[2])).toBe(service.dateKey(times[3]));
    expect(service.currentTimeIndex()).toBe(3);

    service.hourNumber.set(2);
    expect(service.time()).toEqual(times[2]);

    service.hourNumber.set(3);
    expect(service.time()).toEqual(times[3]);
  });

  it('uses 25 actual hours when fallback times are needed on the autumn DST transition', () => {
    vi.setSystemTime(new Date('2026-10-25T01:30:00.000Z'));
    weatherTimezone.set('Europe/Amsterdam');
    weatherTimes.set([]);
    TestBed.tick();

    const times = service.selectedDayTimes();

    expect(times).toHaveLength(25);
    expect(times[0]).toEqual(new Date('2026-10-24T22:00:00.000Z'));
    expect(times[24]).toEqual(new Date('2026-10-25T22:00:00.000Z'));
  });

  it('updates whether the current time is selected', () => {
    service.hourNumber.set(9);
    TestBed.tick();

    expect(service.currentTimeSelected()).toBe(false);

    service.hourNumber.set(10);
    TestBed.tick();

    expect(service.currentTimeSelected()).toBe(true);

    service.dayNumber.set(1);
    TestBed.tick();

    expect(service.currentTimeSelected()).toBe(false);

    service.dayNumber.set(0);
    TestBed.tick();

    expect(service.currentTimeSelected()).toBe(true);
  });

  it('allows selecting days within the configured forecast range', () => {
    service.dayNumber.set(6);
    TestBed.tick();

    expect(service.dayNumber()).toBe(6);
  });

  it('preserves the selected day when the forecast range is increased', () => {
    service.dayNumber.set(5);
    TestBed.tick();

    settingsService.updateAppSettings({ forecastDays: 14 });
    TestBed.tick();

    expect(service.dayNumber()).toBe(5);
  });

  it('resets the selected day when the forecast range is reduced', () => {
    service.dayNumber.set(5);
    TestBed.tick();

    settingsService.updateAppSettings({ forecastDays: 3 });
    TestBed.tick();

    expect(service.dayNumber()).toBe(0);
  });

  it('updates the selected hour when the next hour begins', () => {
    vi.advanceTimersByTime(30 * 60 * 1000 + 1);
    TestBed.tick();

    expect(service.hourNumber()).toBe(11);
    expect(service.currentTimeSelected()).toBe(true);
  });

  it('does not update the selected hour after a manual time selection', () => {
    service.hourNumber.set(9);
    TestBed.tick();

    expect(service.currentTimeSelected()).toBe(false);

    vi.advanceTimersByTime(30 * 60 * 1000 + 1);
    TestBed.tick();

    expect(service.hourNumber()).toBe(9);
    expect(service.currentTimeSelected()).toBe(false);
  });
});
