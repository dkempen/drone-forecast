import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { WeatherService } from '../../services/weather/weather.service';
import { ForecastDataStatusComponent } from './forecast-data-status.component';

describe('ForecastDataStatusComponent', () => {
  let fixture: ComponentFixture<ForecastDataStatusComponent>;
  let loading: ReturnType<typeof signal<boolean>>;
  let hasLocation: ReturnType<typeof signal<boolean>>;
  let lastUpdated: ReturnType<typeof signal<Date | null>>;
  let refresh: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loading = signal(false);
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
              isLoading: () => loading(),
              hasValue: () => true,
              status: () => 'success',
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

  it('refreshes the forecast when the control is clicked', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    button.click();

    expect(refresh).toHaveBeenCalledOnce();
  });

  it('disables the refresh control while weather data is loading', () => {
    loading.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('calculates the forecast age in whole minutes', () => {
    lastUpdated.set(new Date(Date.now() - 125_000));

    const component = fixture.componentInstance as unknown as {
      forecastAgeMinutes: () => number | null;
    };

    expect(component.forecastAgeMinutes()).toBe(2);
  });
});
