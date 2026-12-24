import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { WeatherService } from '../../services/weather/weather.service';
import { ForecastDataStatusComponent } from './forecast-data-status.component';

type ForecastDataStatusApi = {
  now: () => number;
  forecastAgeMinutes: () => number | null;
  forecastAge: () => string | null;
  unitDayShort: () => string;
  unitHourShort: () => string;
  unitMinuteShort: () => string;
};

describe('ForecastDataStatusComponent', () => {
  let fixture: ComponentFixture<ForecastDataStatusComponent>;
  let fetching: ReturnType<typeof signal<boolean>>;
  let hasError: ReturnType<typeof signal<boolean>>;
  let hasLocation: ReturnType<typeof signal<boolean>>;
  let lastUpdated: ReturnType<typeof signal<Date | null>>;
  let refresh: ReturnType<typeof vi.fn>;

  const api = (): ForecastDataStatusApi => fixture.componentInstance as unknown as ForecastDataStatusApi;

  const setForecastAge = (minutes: number): void => {
    lastUpdated.set(new Date(api().now() - minutes * 60_000));
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));

    fetching = signal(false);
    hasError = signal(false);
    hasLocation = signal(true);
    lastUpdated = signal<Date | null>(new Date());
    refresh = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ForecastDataStatusComponent],
      providers: [
        {
          provide: WeatherService,
          useValue: {
            weather: {
              data: () => ({}),
              isError: () => hasError(),
              isFetching: () => fetching(),
            },
            hasLocation: hasLocation.asReadonly(),
            lastUpdated: lastUpdated.asReadonly(),
            refresh,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastDataStatusComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('updates the clock when the timer fires', () => {
    const initialNow = api().now();

    vi.advanceTimersByTime(60_000);

    expect(api().now()).toBeGreaterThan(initialNow);
  });

  it('hides the refresh control when no location is available', () => {
    hasLocation.set(false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('shows the live status and refresh control when a location is available', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button).not.toBeNull();
    expect(button.querySelector('.status-live')).not.toBeNull();
    expect(button.disabled).toBe(false);
  });

  it('shows an error status when a refresh fails despite cached data', () => {
    hasError.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.querySelector('.status-error')).not.toBeNull();
  });

  it('announces forecast status changes to screen readers', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const status = fixture.nativeElement.querySelector('#forecast-status-label') as HTMLElement;

    expect(button.getAttribute('aria-labelledby')).toBe('forecast-refresh-label forecast-status-label forecast-age');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.getAttribute('aria-atomic')).toBe('true');

    const initialStatus = status.textContent;

    hasError.set(true);
    fixture.detectChanges();

    expect(status.textContent).not.toBe(initialStatus);
  });

  it('refreshes the forecast when the control is clicked', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    button.click();

    expect(refresh).toHaveBeenCalledOnce();
  });

  it('disables the refresh control while weather data is fetching', () => {
    fetching.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('calculates the forecast age in whole minutes', () => {
    setForecastAge(2);

    expect(api().forecastAgeMinutes()).toBe(2);
  });

  it('returns no forecast age when no update timestamp is available', () => {
    lastUpdated.set(null);

    expect(api().forecastAgeMinutes()).toBeNull();
    expect(api().forecastAge()).toBeNull();
  });

  it('formats the forecast age in minutes', () => {
    setForecastAge(25);

    expect(api().forecastAge()).toBe(`25${api().unitMinuteShort()}`);
  });

  it('formats the forecast age in hours', () => {
    setForecastAge(125);

    expect(api().forecastAge()).toBe(`2${api().unitHourShort()}`);
  });

  it('formats the forecast age in days', () => {
    setForecastAge(2 * 24 * 60 + 125);

    expect(api().forecastAge()).toBe(`2${api().unitDayShort()}`);
  });
});
