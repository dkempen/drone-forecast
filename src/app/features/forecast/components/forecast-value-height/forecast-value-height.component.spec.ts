import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastValueHeightComponent } from './forecast-value-height.component';

describe('ForecastValueHeightComponent', () => {
  let fixture: ComponentFixture<ForecastValueHeightComponent>;

  beforeEach(async () => {
    localStorage.removeItem('settings');

    const forecasts = signal<Forecasts | undefined>({
      windSpeed: {
        value: {
          at10m: 5,
          at80m: 19.6,
          at120m: 30,
        },
        conclusion: Conclusion.Good,
      },
    } as Forecasts);

    await TestBed.configureTestingModule({
      imports: [ForecastValueHeightComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: { forecasts },
        },
      ],
    }).compileComponents();

    TestBed.inject(SettingsService)
      .get((settings) => settings.app.assessmentAltitude)
      .set(80);

    fixture = TestBed.createComponent(ForecastValueHeightComponent);

    fixture.componentRef.setInput('card', {
      component: ForecastValueHeightComponent,
      type: ForecastType.WindSpeed,
      icon: 'bi-wind',
      icons: new Map<number, string>([
        [0, 'bi-wind'],
        [20, 'bi-wind-strong'],
      ]),
      iconValue: 'at10m',
      unit: Unit.KilometersPerHour,
      property: 'windSpeed',
    });

    fixture.detectChanges();
    TestBed.tick();
  });

  it('uses the selected assessment altitude when choosing the icon', () => {
    const component = fixture.componentInstance as unknown as {
      icon: () => string;
      forecast: () => { value: { at10m: number | null; at80m: number | null; at120m: number | null } } | null;
    };

    expect(component.forecast()?.value.at80m).toBe(19.6);
    expect(component.icon()).toBe('bi-wind-strong');
  });
});
