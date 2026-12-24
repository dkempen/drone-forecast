import { Component, EventEmitter, Input, Output, computed, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { LocaleService } from '../../../../core/services/i10n/i10n.service';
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
};

describe('TimePickerComponent', () => {
  let component: TimePickerComponent;
  let fixture: ComponentFixture<TimePickerComponent>;
  let getHourlyConclusionsByDay: ReturnType<typeof vi.fn>;
  let hourlyConclusions: WritableSignal<HourlyConclusions | undefined>;
  let selectedDayTimes: WritableSignal<Date[]>;
  let timeZone: WritableSignal<string>;
  let locale: WritableSignal<string>;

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
    locale = signal('en-US');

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
        {
          provide: LocaleService,
          useValue: { locale: locale.asReadonly() },
        },
      ],
    })
      .overrideComponent(TimePickerComponent, {
        set: {
          template: '<button type="button" (click)="onNowButtonClicked()">Now</button>',
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TimePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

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

    expect(api().gradients()).toEqual(
      api()
        .days()
        .map(() => 'var(--secondary-bg)'),
    );
  });

  it('uses the fallback gradient when a day has no conclusion colours', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([{}]);

    expect(api().gradients()).toEqual(['var(--secondary-bg)']);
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

  it('uses a solid background for a single conclusion', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([{ first: Conclusion.Good }]);

    expect(api().gradients()[0]).toBe('var(--success-bg)');
  });

  it('removes redundant stops for consecutive identical conclusions', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([
      {
        first: Conclusion.Good,
        second: Conclusion.Good,
        third: Conclusion.Good,
      },
    ]);

    expect(api().gradients()[0]).toBe(
      'linear-gradient(to right, var(--success-bg) var(--buffer), var(--success-bg) 100%)',
    );
  });

  it('generates consecutive displayed dates starting at local midnight', () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dates = api().days();

    expect(dates.length).toBeGreaterThan(0);

    dates.forEach((date, index) => {
      const expected = new Date(today);
      expected.setDate(expected.getDate() + index);

      expect(date).toEqual(expected);
    });
  });

  it('uses a twelve-hour day period when the locale supports it', () => {
    locale.set('en-US');

    const date = selectedDayTimes()[13]!;
    const expected = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      timeZone: timeZone(),
    }).format(date);

    expect(api().sliderOptions().translate(13)).toBe(expected);
  });

  it('uses the hour unit when the locale has no day period', () => {
    locale.set('nl-NL');

    const date = selectedDayTimes()[13]!;
    const parts = new Intl.DateTimeFormat('nl-NL', {
      hour: 'numeric',
      timeZone: timeZone(),
    }).formatToParts(date);

    expect(parts.some((part) => part.type === 'dayPeriod')).toBe(false);
    expect(api().sliderOptions().translate(13)).toContain('13');
  });

  it('returns an empty slider label when the requested hour is unavailable', () => {
    selectedDayTimes.set([]);

    expect(api().sliderOptions().translate(0)).toBe('');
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

  it('resets the selected day and hour when Now is clicked', () => {
    const timeService = TestBed.inject(TimeService);

    timeService.dayNumber.set(1);
    timeService.hourNumber.set((new Date().getHours() + 1) % 24);

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();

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
