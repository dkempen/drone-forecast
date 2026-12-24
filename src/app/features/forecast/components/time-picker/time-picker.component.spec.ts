import { LabelType, NgxSliderModule, type Options } from '@angular-slider/ngx-slider';
import { registerLocaleData } from '@angular/common';
import localeNl from '@angular/common/locales/nl';
import { Component, EventEmitter, Input, Output, computed, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { LocaleService } from '../../../../core/services/i10n/i10n.service';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, HourlyConclusions } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { TimeService } from '../../services/time/time.service';
import { TimePickerComponent } from './time-picker.component';

registerLocaleData(localeNl);

vi.mock('torph', () => ({
  TextMorph: class {
    private readonly element: HTMLElement;

    public constructor({ element }: { element: HTMLElement }) {
      this.element = element;
    }

    public update(value: string): void {
      this.element.textContent = value;
    }

    public destroy(): void {}
  },
}));

vi.mock('torph/plugins/odometer', () => ({
  odometer: () => ({
    name: 'odometer',
    runs: undefined,
  }),
}));

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'ngx-slider',
  template: '<span class="slider-label">{{ label }}</span>',
  host: {
    '[attr.data-value]': 'value',
    '[attr.data-ceil]': 'options.ceil',
  },
})
export class NgxSliderMockComponent {
  @Input() value = 0;
  @Input() options: Options = {};
  @Output() valueChange = new EventEmitter<number>();

  protected get label(): string {
    return this.options.translate?.(this.value, LabelType.Low) ?? '';
  }
}

describe('TimePickerComponent', () => {
  let fixture: ComponentFixture<TimePickerComponent>;
  let getHourlyConclusionsByDay: ReturnType<typeof vi.fn>;
  let hourlyConclusions: WritableSignal<HourlyConclusions | null>;
  let selectedDayTimes: WritableSignal<Date[]>;
  let timeZone: WritableSignal<string>;
  let locale: WritableSignal<string>;
  let hourNumber: WritableSignal<number>;
  let dayNumber: WritableSignal<number>;

  const sliderElement = (): HTMLElement => {
    const element = fixture.nativeElement.querySelector('.timepicker') as HTMLElement | null;

    if (!element) {
      throw new Error('Time slider was not found.');
    }

    return element;
  };

  const sliderLabel = (): string => sliderElement().querySelector('.slider-label')?.textContent?.trim() ?? '';

  const dayLabels = (): HTMLLabelElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.days label') as NodeListOf<HTMLLabelElement>);

  const dayInputs = (): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input[name="day"]') as NodeListOf<HTMLInputElement>);

  const firstDayLabel = (): HTMLLabelElement => {
    const label = dayLabels()[0];

    if (!label) {
      throw new Error('First forecast day was not rendered.');
    }

    return label;
  };

  const timeNowValues = (): string[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.time-now .text-morph__value') as NodeListOf<HTMLElement>).map(
      (element) => element.textContent?.trim() ?? '',
    );

  beforeEach(async () => {
    localStorage.removeItem('settings');

    getHourlyConclusionsByDay = vi.fn((_hourly: HourlyConclusions, daysAhead: number): HourlyConclusions[] =>
      Array.from({ length: daysAhead }, () => ({ first: Conclusion.Good })),
    );

    hourlyConclusions = signal<HourlyConclusions | null>(null);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    selectedDayTimes = signal(
      Array.from({ length: 24 }, (_, hour) => new Date(today.getTime() + hour * 60 * 60 * 1000)),
    );
    timeZone = signal(Intl.DateTimeFormat().resolvedOptions().timeZone);
    locale = signal('en-US');
    hourNumber = signal(13);
    dayNumber = signal(0);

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
        remove: { imports: [NgxSliderModule] },
        add: { imports: [NgxSliderMockComponent] },
      })
      .compileComponents();

    TestBed.inject(SettingsService).updateAppSettings({ animations: false });

    fixture = TestBed.createComponent(TimePickerComponent);
    fixture.detectChanges();

    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    localStorage.removeItem('settings');
  });

  it('renders one day choice for each configured forecast day', () => {
    TestBed.inject(SettingsService).updateAppSettings({ forecastDays: 3 });
    TestBed.tick();
    fixture.detectChanges();

    expect(dayInputs()).toHaveLength(3);
    expect(dayLabels().every((label) => label.textContent?.trim())).toBe(true);
  });

  it('uses the fallback gradient when hourly conclusions are unavailable', () => {
    expect(firstDayLabel().style.getPropertyValue('--forecast-gradient')).toBe('var(--secondary-bg)');
  });

  it('recalculates gradients when the number of displayed days changes', () => {
    const hourly: HourlyConclusions = {};
    hourlyConclusions.set(hourly);
    fixture.detectChanges();

    expect(getHourlyConclusionsByDay).toHaveBeenCalledWith(hourly, 7);

    TestBed.inject(SettingsService).updateAppSettings({ forecastDays: 3 });
    TestBed.tick();
    fixture.detectChanges();

    expect(getHourlyConclusionsByDay).toHaveBeenLastCalledWith(hourly, 3);
    expect(dayInputs()).toHaveLength(3);
  });

  it('uses the fallback gradient when a day has no conclusion colours', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([{}]);
    fixture.detectChanges();

    expect(firstDayLabel().style.getPropertyValue('--forecast-gradient')).toBe('var(--secondary-bg)');
  });

  it('renders conclusion colours in the day gradient', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([
      {
        first: Conclusion.Good,
        second: Conclusion.Fair,
        third: Conclusion.Poor,
      },
    ]);
    fixture.detectChanges();

    const gradient = firstDayLabel().style.getPropertyValue('--forecast-gradient');

    expect(gradient).toContain('var(--success-bg)');
    expect(gradient).toContain('var(--warning-bg)');
    expect(gradient).toContain('var(--danger-bg)');
  });

  it('uses a solid background for a single conclusion', () => {
    hourlyConclusions.set({});
    getHourlyConclusionsByDay.mockReturnValue([{ first: Conclusion.Good }]);
    fixture.detectChanges();

    expect(firstDayLabel().style.getPropertyValue('--forecast-gradient')).toBe('var(--success-bg)');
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
    fixture.detectChanges();

    expect(firstDayLabel().style.getPropertyValue('--forecast-gradient')).toBe(
      'linear-gradient(to right, var(--success-bg) var(--buffer), var(--success-bg) 100%)',
    );
  });

  it('uses a twelve-hour day period when the locale supports it', () => {
    hourNumber.set(13);
    fixture.detectChanges();

    const date = selectedDayTimes()[13]!;
    const expected = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      timeZone: timeZone(),
    }).format(date);

    expect(sliderLabel()).toBe(expected);
  });

  it('uses the hour unit when the locale has no day period', () => {
    locale.set('nl-NL');
    fixture.detectChanges();

    const date = selectedDayTimes()[13]!;
    const parts = new Intl.DateTimeFormat('nl-NL', {
      hour: 'numeric',
      timeZone: timeZone(),
    }).formatToParts(date);

    expect(parts.some((part) => part.type === 'dayPeriod')).toBe(false);
    expect(sliderLabel()).toContain('13');
  });

  it('renders an empty slider label when the requested hour is unavailable', () => {
    selectedDayTimes.set([]);
    fixture.detectChanges();

    expect(sliderLabel()).toBe('');
  });

  it('uses the day-period formatter for slider labels', () => {
    expect(sliderLabel()).not.toBe('');
  });

  it('uses the same label for the repeated autumn hour', () => {
    const firstHour = new Date('2026-10-24T22:00:00.000Z');
    const times = Array.from({ length: 25 }, (_, index) => new Date(firstHour.getTime() + index * 60 * 60 * 1000));

    timeZone.set('Europe/Amsterdam');
    selectedDayTimes.set(times);

    hourNumber.set(2);
    fixture.detectChanges();
    const firstLabel = sliderLabel();

    hourNumber.set(3);
    fixture.detectChanges();

    expect(sliderLabel()).toBe(firstLabel);
  });

  it.each([
    { showSeconds: false, interval: 60_000 },
    { showSeconds: true, interval: 1_000 },
  ])('updates the displayed clock at the configured precision ($showSeconds)', async ({ showSeconds, interval }) => {
    fixture.destroy();
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date(2026, 5, 15, 13, 5, 9, 500));
      TestBed.inject(SettingsService).updateAppSettings({ showSeconds, animations: false });

      fixture = TestBed.createComponent(TimePickerComponent);
      fixture.detectChanges();
      TestBed.tick();
      await fixture.whenStable();

      const initialValues = timeNowValues();
      const delay = interval - (Date.now() % interval);

      vi.advanceTimersByTime(delay - 1);
      TestBed.tick();
      fixture.detectChanges();

      expect(timeNowValues()).toEqual(initialValues);

      vi.advanceTimersByTime(1);
      TestBed.tick();
      fixture.detectChanges();

      expect(timeNowValues()).not.toEqual(initialValues);
    } finally {
      vi.useRealTimers();
    }
  });

  it('resets the selected day and hour when the current-time button is clicked', () => {
    dayNumber.set(1);
    hourNumber.set((new Date().getHours() + 1) % 24);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.time-now') as HTMLButtonElement;

    expect(button.classList).not.toContain('hover');

    button.click();
    fixture.detectChanges();

    expect(button.classList).toContain('hover');
    expect(sliderElement().getAttribute('data-value')).toBe(String(new Date().getHours()));
  });

  it('refreshes the displayed dates when midnight is reached', () => {
    fixture.destroy();
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 59, 59, 999));

      fixture = TestBed.createComponent(TimePickerComponent);
      fixture.detectChanges();

      const initialLabel = firstDayLabel().textContent?.trim();

      vi.advanceTimersByTime(1);
      TestBed.tick();
      fixture.detectChanges();

      expect(firstDayLabel().textContent?.trim()).not.toBe(initialLabel);
    } finally {
      vi.useRealTimers();
    }
  });
});
