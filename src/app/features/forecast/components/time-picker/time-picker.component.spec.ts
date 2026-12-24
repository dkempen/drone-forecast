import { Component, EventEmitter, Input, Output, computed, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, HourlyConclusions } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { TimeService } from '../../services/time/time.service';
import { TimePickerComponent } from './time-picker.component';

// eslint-disable-next-line @angular-eslint/component-selector
@Component({ selector: 'ngx-slider', template: '' })
export class NgxSliderMockComponent {
  @Input() value = 0;
  @Input() options: unknown;
  @Output() valueChange = new EventEmitter<number>();
}

type TimePickerApi = {
  days: WritableSignal<Date[]>;
  now: () => Date;
  gradients: () => string[];
  sliderOptions: () => { ceil: number; translate: (index: number) => string };
  unitHourShort: () => string;
  generateGradient: (colors: string[], solidFraction?: number) => string;
  getNextDays: (daysAhead: number) => Date[];
  getDayPeriod: (index: number, formatter: Intl.DateTimeFormat, unitHour: string) => string;
  millisecondsUntilNextDay: () => number;
  onNowButtonClicked: () => void;
};

describe('TimePickerComponent', () => {
  let component: TimePickerComponent;
  let fixture: ComponentFixture<TimePickerComponent>;
  let getHourlyConclusionsByDay: ReturnType<typeof vi.fn>;
  let hourlyConclusions: WritableSignal<HourlyConclusions | undefined>;
  let selectedDayTimes: WritableSignal<Date[]>;
  let timeZone: WritableSignal<string>;

  const api = (): TimePickerApi => component as unknown as TimePickerApi;

  beforeEach(async () => {
    getHourlyConclusionsByDay = vi.fn((): HourlyConclusions[] => []);
    hourlyConclusions = signal<HourlyConclusions | undefined>({});

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    selectedDayTimes = signal(
      Array.from({ length: 24 }, (_, hour) => new Date(today.getTime() + hour * 60 * 60 * 1000)),
    );
    timeZone = signal(Intl.DateTimeFormat().resolvedOptions().timeZone);

    const hourNumber = signal(new Date().getHours());
    const dayNumber = signal(0);

    const timeServiceMock = {
      timezone: timeZone,
      selectedDayTimes,
      hourNumber,
      dayNumber,
      currentTimeSelected: computed(() => dayNumber() === 0 && hourNumber() === new Date().getHours()),
      currentHour: () => new Date().getHours(),
      getCalendarDateForDay: (day: number) => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + day);

        return date;
      },
      millisecondsUntilNextDay: () => {
        const tomorrow = new Date();
        tomorrow.setHours(24, 0, 0, 0);

        return tomorrow.getTime() - Date.now();
      },
    } as unknown as TimeService;

    await TestBed.configureTestingModule({
      imports: [TimePickerComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: {
            hourlyConclusions,
            getHourlyConclusionsByDay,
          },
        },
        {
          provide: TimeService,
          useValue: timeServiceMock,
        },
      ],
    })
      .overrideComponent(TimePickerComponent, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(TimePickerComponent);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('recalculates gradients when the displayed dates change', () => {
    const currentDays = api().days();

    api().gradients();

    expect(getHourlyConclusionsByDay).toHaveBeenCalledTimes(1);

    api().days.set(currentDays.map((date) => new Date(date.getTime() + 1)));
    api().gradients();

    expect(getHourlyConclusionsByDay).toHaveBeenCalledTimes(2);
  });

  it('uses the fallback gradient when hourly conclusions are unavailable', () => {
    hourlyConclusions.set(undefined);
    getHourlyConclusionsByDay.mockReturnValue({});

    expect(api().gradients()).toEqual(
      api()
        .days()
        .map(() => 'var(--secondary-bg)'),
    );
  });

  it('uses conclusion colours in the gradient', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([
      {
        first: Conclusion.Good,
        second: Conclusion.Fair,
        third: Conclusion.Poor,
      },
    ]);

    const gradient = api().gradients()[0];

    expect(gradient).toContain('var(--success-bg)');
    expect(gradient).toContain('var(--warning-bg)');
    expect(gradient).toContain('var(--danger-bg)');
  });

  it('generates the fallback gradient when there are no colours', () => {
    expect(api().generateGradient([])).toBe('var(--secondary-bg)');
  });

  it('generates a solid gradient for one colour', () => {
    expect(api().generateGradient(['success'])).toBe('var(--success-bg)');
  });

  it('generates a gradient for multiple colours', () => {
    const gradient = api().generateGradient(['success', 'warning', 'danger']);

    expect(gradient).toContain('linear-gradient(to right');
    expect(gradient).toContain('var(--success-bg)');
    expect(gradient).toContain('var(--warning-bg)');
    expect(gradient).toContain('var(--danger-bg)');
  });

  it('removes redundant stops when consecutive colours are identical', () => {
    const gradient = api().generateGradient(['success', 'success', 'success']);

    expect(gradient).toContain('var(--success-bg)');
    expect(gradient).not.toContain('var(--warning-bg)');
  });

  it('generates consecutive dates starting at local midnight', () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dates = api().getNextDays(3);

    expect(dates).toHaveLength(3);
    expect(dates[0]).toEqual(today);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    expect(dates[1]).toEqual(tomorrow);

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    expect(dates[2]).toEqual(dayAfterTomorrow);
  });

  it('returns an empty list when no forecast days are requested', () => {
    expect(api().getNextDays(0)).toEqual([]);
  });

  it('formats an hour using a twelve-hour locale', () => {
    const formatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric' });
    const expected = formatter.format(selectedDayTimes()[13]);

    expect(api().getDayPeriod(13, formatter, api().unitHourShort())).toBe(expected);
  });

  it('uses the hour unit when the locale does not have a day period', () => {
    const formatter = new Intl.DateTimeFormat('nl-NL', { hour: 'numeric' });
    const hasDayPeriod = formatter.formatToParts(selectedDayTimes()[13]).some((part) => part.type === 'dayPeriod');

    expect(hasDayPeriod).toBe(false);
    expect(api().getDayPeriod(13, formatter, api().unitHourShort())).toBe(`13${api().unitHourShort()}`);
  });

  it('uses the day-period formatter for slider labels', () => {
    expect(api().sliderOptions().translate(13)).not.toBe('');
  });

  it('uses all available hours and repeats the label for the repeated autumn hour', () => {
    const firstHour = new Date('2026-10-24T22:00:00.000Z');
    const times = Array.from({ length: 25 }, (_, index) => new Date(firstHour.getTime() + index * 60 * 60 * 1000));

    timeZone.set('Europe/Amsterdam');
    selectedDayTimes.set(times);

    const options = api().sliderOptions();

    expect(options.ceil).toBe(24);
    expect(options.translate(2)).toBe(options.translate(3));
  });

  it.each([
    { showSeconds: false, interval: 60_000 },
    { showSeconds: true, interval: 1_000 },
  ])('updates the clock at the displayed precision ($showSeconds)', ({ showSeconds, interval }) => {
    fixture.destroy();
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date(2026, 5, 15, 13, 5, 9, 500));
      TestBed.inject(SettingsService).updateAppSettings({ showSeconds });

      fixture = TestBed.createComponent(TimePickerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      TestBed.tick();

      const initialTime = api().now().getTime();
      const delay = interval - (Date.now() % interval);

      vi.advanceTimersByTime(delay - 1);
      TestBed.tick();

      expect(api().now().getTime()).toBe(initialTime);

      vi.advanceTimersByTime(1);
      TestBed.tick();

      expect(api().now().getTime()).toBe(initialTime + delay);
    } finally {
      fixture.destroy();
      TestBed.inject(SettingsService).updateAppSettings({ showSeconds: false });
      vi.useRealTimers();
    }
  });

  it('calculates the duration until the next midnight', () => {
    const duration = api().millisecondsUntilNextDay();

    expect(duration).toBeGreaterThan(0);
    expect(duration).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
  });

  it('resets the selected day and hour when Now is clicked', () => {
    const timeService = TestBed.inject(TimeService);

    timeService.dayNumber.set(1);
    timeService.hourNumber.set((new Date().getHours() + 1) % 24);

    api().onNowButtonClicked();

    expect(timeService.dayNumber()).toBe(0);
    expect(timeService.hourNumber()).toBe(new Date().getHours());
  });

  it('refreshes the available dates when midnight is reached', () => {
    fixture.destroy();

    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 59, 59, 999));

      fixture = TestBed.createComponent(TimePickerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      vi.advanceTimersByTime(1);
      TestBed.tick();

      expect(api().days()[0]).toEqual(new Date(2026, 5, 16));
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });
});
