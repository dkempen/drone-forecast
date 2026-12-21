import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastValueDirectionComponent } from './forecast-value-direction.component';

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

describe('ForecastValueDirectionComponent', () => {
  let fixture: ComponentFixture<ForecastValueDirectionComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  beforeEach(async () => {
    localStorage.removeItem('settings');

    forecasts = signal<Forecasts | undefined>({
      windDirection: {
        value: {
          at10m: 20,
          at80m: 350,
          at120m: 90,
        },
        conclusion: Conclusion.Good,
      },
    } as Forecasts);

    await TestBed.configureTestingModule({
      imports: [ForecastValueDirectionComponent],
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

    fixture = TestBed.createComponent(ForecastValueDirectionComponent);

    fixture.componentRef.setInput('card', {
      component: ForecastValueDirectionComponent,
      type: ForecastType.WindDirection,
      icon: 'bi-compass',
      unit: Unit.Degrees,
      property: 'windDirection',
    });

    fixture.detectChanges();
    TestBed.tick();
  });

  it('uses the configured altitude for the displayed direction', () => {
    const component = fixture.componentInstance as unknown as {
      direction: () => number | null;
      angle: () => number;
    };

    expect(component.direction()).toBe(350);
    expect(component.angle()).toBe(350);
  });

  it('uses the shortest rotation when the direction crosses north', () => {
    forecasts.set({
      windDirection: {
        value: {
          at10m: 20,
          at80m: 10,
          at120m: 90,
        },
        conclusion: Conclusion.Good,
      },
    } as Forecasts);

    TestBed.tick();
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      angle: () => number;
      hasDirectionChanged: () => boolean;
    };

    expect(component.angle()).toBe(370);
    expect(component.hasDirectionChanged()).toBe(true);
  });
});
