import { computed, signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { WeatherService } from '../weather/weather.service';
import { TimeService } from './time.service';

describe('TimeService', () => {
  let service: TimeService;
  let settingsService: SettingsService;
  let weatherTimezone: WritableSignal<string>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 10, 30));

    weatherTimezone = signal(Intl.DateTimeFormat().resolvedOptions().timeZone);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: WeatherService,
          useValue: {
            weather: {
              value: computed(() => ({ timezone: weatherTimezone() })),
            },
          },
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

  it('initializes the selected time to the current hour', () => {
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

  it('resets the selected day when it reaches the forecast-day limit', () => {
    service.dayNumber.set(7);
    TestBed.tick();

    expect(service.dayNumber()).toBe(0);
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
