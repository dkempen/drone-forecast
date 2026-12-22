import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastValueNumberComponent } from './forecast-value-number.component';

vi.mock('torph', () => ({
  TextMorph: class {
    public update(): void {}

    public destroy(): void {}
  },
}));

vi.mock('torph/plugins/odometer', () => ({
  odometer: () => ({
    name: 'odometer',
    runs: undefined,
  }),
}));

describe('ForecastValueNumberComponent', () => {
  let fixture: ComponentFixture<ForecastValueNumberComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  beforeEach(async () => {
    localStorage.removeItem('settings');

    forecasts = signal<Forecasts | undefined>({
      precipitation: {
        value: 32.4,
        conclusion: Conclusion.Good,
      },
    } as Forecasts);

    await TestBed.configureTestingModule({
      imports: [ForecastValueNumberComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: { forecasts },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueNumberComponent);

    fixture.componentRef.setInput('card', {
      component: ForecastValueNumberComponent,
      type: ForecastType.Precipitation,
      icon: 'bi-cloud-rain',
      icons: new Map<number, string>([
        [0, 'bi-cloud'],
        [10, 'bi-cloud-drizzle'],
        [25, 'bi-cloud-rain'],
        [50, 'bi-cloud-rain-heavy'],
      ]),
      unit: Unit.Percent,
      property: 'precipitation',
    });

    fixture.detectChanges();
  });

  it('reads the configured forecast value', () => {
    const component = fixture.componentInstance as unknown as {
      forecast: () => { value: number | null; conclusion: Conclusion } | null;
    };

    expect(component.forecast()?.value).toBe(32.4);
  });

  it('selects the icon matching the numeric threshold', () => {
    const component = fixture.componentInstance as unknown as {
      icon: () => string;
    };

    expect(component.icon()).toBe('bi-cloud-rain');
  });

  it('updates when the forecast data changes', () => {
    forecasts.set({
      precipitation: {
        value: 60,
        conclusion: Conclusion.Poor,
      },
    } as Forecasts);

    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      forecast: () => { value: number | null; conclusion: Conclusion } | null;
      icon: () => string;
    };

    expect(component.forecast()?.value).toBe(60);
    expect(component.icon()).toBe('bi-cloud-rain-heavy');
  });

  it('labels wind gusts with their available 10m measurement height', () => {
    TestBed.inject(SettingsService).updateAppSettings({ assessmentAltitude: 80 });

    forecasts.set({
      windGusts: {
        value: 40,
        conclusion: Conclusion.Fair,
      },
    } as Forecasts);

    fixture.componentRef.setInput('card', {
      component: ForecastValueNumberComponent,
      type: ForecastType.WindGusts,
      icon: 'bi-wind',
      unit: Unit.KilometersPerHour,
      property: 'windGusts',
    });

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.measurement-altitude')?.textContent.trim()).toBe('10m');
  });
});
