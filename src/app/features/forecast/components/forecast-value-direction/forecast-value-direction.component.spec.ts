import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, ForecastCard, Forecasts, ForecastType, Unit } from '../../models/forecast';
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

  const createCard = (
    icons?: ReadonlyMap<number, string> | ReadonlyMap<boolean, string>,
    iconValue?: string,
  ): ForecastCard => ({
    component: ForecastValueDirectionComponent,
    type: ForecastType.WindDirection,
    icon: 'fallback',
    unit: Unit.Degrees,
    property: 'windDirection',
    ...(icons === undefined ? {} : { icons }),
    ...(iconValue === undefined ? {} : { iconValue }),
  });

  const setForecastValue = (value: unknown): void => {
    forecasts.set({
      windDirection: {
        value,
        conclusion: Conclusion.Good,
      },
    } as unknown as Forecasts);

    TestBed.tick();
    fixture.detectChanges();
  };

  const setCard = (icons?: ReadonlyMap<number, string> | ReadonlyMap<boolean, string>, iconValue?: string): void => {
    fixture.componentRef.setInput('card', createCard(icons, iconValue));
    fixture.detectChanges();
  };

  const readIcon = (): string => (fixture.componentInstance as unknown as { icon: () => string }).icon();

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

    TestBed.inject(SettingsService).updateAppSettings({ assessmentAltitude: 80 });

    fixture = TestBed.createComponent(ForecastValueDirectionComponent);
    fixture.componentRef.setInput('card', createCard());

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

  it('uses the configured altitude when selecting a height-based icon', () => {
    setCard(
      new Map<number, string>([
        [10, 'low'],
        [300, 'high'],
      ]),
      'at10m',
    );

    setForecastValue({
      at10m: 20,
      at80m: 350,
      at120m: 90,
    });

    expect(readIcon()).toBe('high');
  });

  it('rounds numeric icon values before checking thresholds', () => {
    setCard(
      new Map<number, string>([
        [10, 'low'],
        [20, 'high'],
      ]),
      'at10m',
    );

    setForecastValue({
      at10m: 19.5,
      at80m: 10,
      at120m: 30,
    });

    expect(readIcon()).toBe('low');
  });

  it('uses the first numeric icon as the fallback below its threshold', () => {
    setCard(
      new Map<number, string>([
        [10, 'low'],
        [20, 'high'],
      ]),
      'at10m',
    );

    setForecastValue({
      at10m: 5,
      at80m: 15,
      at120m: 25,
    });

    expect(readIcon()).toBe('low');
  });

  it('uses a numeric property when the value is not a complete height object', () => {
    setCard(
      new Map<number, string>([
        [10, 'low'],
        [20, 'high'],
      ]),
      'at10m',
    );

    setForecastValue({ at10m: 25 });

    expect(readIcon()).toBe('high');
  });

  it('selects boolean icons from an object property', () => {
    setCard(
      new Map<boolean, string>([
        [true, 'day'],
        [false, 'night'],
      ]),
      'isDay',
    );

    setForecastValue({ isDay: true });
    expect(readIcon()).toBe('day');

    setForecastValue({ isDay: false });
    expect(readIcon()).toBe('night');
  });

  it('uses the fallback when a boolean value has no matching icon', () => {
    setCard(new Map<boolean, string>([[true, 'day']]), 'isDay');

    setForecastValue({ isDay: false });

    expect(readIcon()).toBe('fallback');
  });

  it('uses the fallback when the requested icon property does not exist', () => {
    setCard(new Map<number, string>([[10, 'low']]), 'missing');

    setForecastValue({
      at10m: 10,
      at80m: 20,
      at120m: 30,
    });

    expect(readIcon()).toBe('fallback');
  });

  it('uses the fallback when an icon property is requested from a non-object value', () => {
    setCard(new Map<number, string>([[10, 'low']]), 'at10m');

    setForecastValue(15);

    expect(readIcon()).toBe('fallback');
  });

  it('uses the fallback when no icon thresholds are configured', () => {
    setCard(new Map<number, string>());

    setForecastValue(15);

    expect(readIcon()).toBe('fallback');
  });

  it('returns no direction when the forecast altitude is missing', () => {
    setForecastValue({ at10m: 20, at80m: null, at120m: 90 });

    const component = fixture.componentInstance as unknown as { direction: () => number | null };

    expect(component.direction()).toBeNull();
  });

  it('handles missing and unchanged alternate altitude directions', () => {
    setForecastValue({ at10m: 20, at80m: null, at120m: 90 });

    const component = fixture.componentInstance as unknown as {
      direction: () => number | null;
      otherAngles: () => Record<'10' | '80' | '120', number>;
    };

    expect(component.direction()).toBeNull();

    setForecastValue({ at10m: 20, at80m: 350, at120m: 90 });
    expect(component.otherAngles()[10]).toBe(20);

    setForecastValue({ at10m: 20, at80m: 350, at120m: 90 });
    expect(component.otherAngles()[10]).toBe(20);
  });

  it('uses the fallback when no forecast is available', () => {
    forecasts.set(undefined);
    TestBed.tick();
    fixture.detectChanges();

    expect(readIcon()).toBe('fallback');
  });
});
