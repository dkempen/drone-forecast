import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { WeatherService } from '../../services/weather/weather.service';
import { ForecastDataStatusComponent } from './forecast-data-status.component';

describe('ForecastDataStatusComponent', () => {
  let fixture: ComponentFixture<ForecastDataStatusComponent>;
  let fetching: ReturnType<typeof signal<boolean>>;
  let pending: ReturnType<typeof signal<boolean>>;
  let data: ReturnType<typeof signal<unknown>>;
  let hasError: ReturnType<typeof signal<boolean>>;
  let hasLocation: ReturnType<typeof signal<boolean>>;
  let lastUpdated: ReturnType<typeof signal<Date | null>>;
  let refresh: ReturnType<typeof vi.fn>;

  const forecastAgeText = (): string =>
    (fixture.nativeElement.querySelector('#forecast-age')?.textContent ?? '').replace(/\s+/g, ' ').trim();

  const setForecastAge = (minutes: number): void => {
    lastUpdated.set(new Date(Date.now() - minutes * 60_000));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));

    fetching = signal(false);
    pending = signal(false);
    data = signal<unknown>({});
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
              data: data.asReadonly(),
              isPending: () => pending(),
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
    fixture.destroy();
    vi.useRealTimers();
  });

  it('updates the displayed forecast age when the clock advances', () => {
    setForecastAge(1);

    expect(forecastAgeText()).toBe('Just updated');

    vi.advanceTimersByTime(60_000);
    TestBed.tick();
    fixture.detectChanges();

    expect(forecastAgeText()).toBe('Updated 2m ago');
  });

  it('keeps the refresh control visible while the location is initializing', () => {
    hasLocation.set(false);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const status = fixture.nativeElement.querySelector('#forecast-status-label') as HTMLElement;

    expect(button).not.toBeNull();
    expect(button.querySelector('.status-loading')).not.toBeNull();
    expect(button.disabled).toBe(true);
    expect(forecastAgeText()).toBe('Loading forecast…');
    expect(status.textContent?.trim()).toBe('Loading forecast');
  });

  it('shows the live status and refresh control when a location is available', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button).not.toBeNull();
    expect(button.querySelector('.status-live')).not.toBeNull();
    expect(button.disabled).toBe(false);
  });

  it('shows a loading status while the initial forecast request is pending', () => {
    data.set(undefined);
    pending.set(true);
    fetching.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const status = fixture.nativeElement.querySelector('#forecast-status-label') as HTMLElement;

    expect(button.querySelector('.status-loading')).not.toBeNull();
    expect(button.querySelector('.status-error')).toBeNull();
    expect(button.disabled).toBe(true);
    expect(forecastAgeText()).toBe('Loading forecast…');
    expect(status.textContent?.trim()).toBe('Loading forecast');
  });

  it('shows an error status when the initial forecast request fails', () => {
    data.set(undefined);
    hasError.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.querySelector('.status-error')).not.toBeNull();
    expect(forecastAgeText()).toBe('Forecast unavailable');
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

    expect(status.textContent?.trim()).toBe('Data retrieved successfully');

    hasError.set(true);
    fixture.detectChanges();

    expect(status.textContent?.trim()).toBe('Data unavailable or retrieval failed');
  });

  it('refreshes the forecast when the control is clicked', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    button.click();

    expect(refresh).toHaveBeenCalledOnce();
  });

  it('does not refresh when no location is available', () => {
    hasLocation.set(false);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    button.click();

    expect(button.disabled).toBe(true);
    expect(refresh).not.toHaveBeenCalled();
  });

  it('disables the refresh control while weather data is fetching', () => {
    fetching.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('displays the forecast age in whole minutes', () => {
    setForecastAge(25);

    expect(forecastAgeText()).toBe('Updated 25m ago');
  });

  it('displays the forecast age in hours', () => {
    setForecastAge(125);

    expect(forecastAgeText()).toBe('Updated 2h ago');
  });

  it('displays the forecast age in days', () => {
    setForecastAge(2 * 24 * 60 + 125);

    expect(forecastAgeText()).toBe('Updated 2d ago');
  });

  it('displays an unavailable message when no update timestamp exists', () => {
    lastUpdated.set(null);
    fixture.detectChanges();

    expect(forecastAgeText()).toBe('Forecast unavailable');
  });
});
