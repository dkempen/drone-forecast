import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, ForecastCard, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastAltitudeValuesComponent } from '../forecast-altitude-values/forecast-altitude-values.component';
import { ForecastValueDirectionComponent } from './forecast-value-direction.component';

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
  selector: 'app-forecast-altitude-values',
  template: '',
})
class ForecastAltitudeValuesStubComponent {
  readonly card = input.required<unknown>();
  readonly forecast = input<unknown>();
  readonly directionAngles = input<unknown>();
  readonly changedDirections = input<unknown>();
  readonly animate = input(false);
}

describe('ForecastValueDirectionComponent', () => {
  let fixture: ComponentFixture<ForecastValueDirectionComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  const initialValue = {
    at10m: 20,
    at80m: 350,
    at120m: 90,
  };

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

  const render = async (value: unknown, card = createCard()): Promise<void> => {
    fixture?.destroy();

    forecasts.set(
      value === undefined
        ? undefined
        : ({
            windDirection: {
              value,
              conclusion: Conclusion.Good,
            },
          } as unknown as Forecasts),
    );

    fixture = TestBed.createComponent(ForecastValueDirectionComponent);
    fixture.componentRef.setInput('card', card);
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    fixture.detectChanges();
  };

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

  const displayedDirection = (): string =>
    fixture.nativeElement.querySelector('.direction .text-morph__value')?.textContent?.trim() ?? '';

  const displayedDegrees = (): string =>
    fixture.nativeElement.querySelector('.degrees .text-morph__value')?.textContent?.trim() ?? '';

  const displayedIcon = (): string =>
    fixture.nativeElement.querySelector('.icon-transition__glyph')?.getAttribute('class') ?? '';

  beforeEach(async () => {
    localStorage.removeItem('settings');

    forecasts = signal<Forecasts | undefined>(undefined);

    await TestBed.configureTestingModule({
      imports: [ForecastValueDirectionComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: { forecasts },
        },
      ],
    })
      .overrideComponent(ForecastValueDirectionComponent, {
        remove: {
          imports: [ForecastAltitudeValuesComponent],
        },
        add: {
          imports: [ForecastAltitudeValuesStubComponent],
        },
      })
      .compileComponents();

    TestBed.inject(SettingsService).updateAppSettings({
      assessmentAltitude: 80,
      animations: false,
    });
  });

  afterEach(() => {
    fixture?.destroy();
    localStorage.removeItem('settings');
  });

  it('renders the direction and compass rotation for the selected altitude', async () => {
    await render(initialValue);

    expect(fixture.nativeElement.querySelector('.flight-altitude')?.textContent.trim()).toBe('80m');
    expect(displayedDirection()).toBe('N');
    expect(displayedDegrees()).toBe('350');

    const arrow = fixture.nativeElement.querySelector('.compass .arrow') as HTMLElement;

    expect(arrow.style.getPropertyValue('--rotate-deg')).toBe('350deg');
  });

  it('uses the shortest rotation when the direction crosses north', async () => {
    await render(initialValue);

    setForecastValue({
      at10m: 20,
      at80m: 10,
      at120m: 90,
    });

    const arrow = fixture.nativeElement.querySelector('.compass .arrow') as HTMLElement;

    expect(displayedDegrees()).toBe('10');
    expect(arrow.style.getPropertyValue('--rotate-deg')).toBe('370deg');
  });

  it('uses the configured altitude when selecting a height-based icon', async () => {
    await render(
      initialValue,
      createCard(
        new Map<number, string>([
          [10, 'low'],
          [300, 'high'],
        ]),
        'at10m',
      ),
    );

    expect(displayedIcon()).toContain('high');
  });

  it('rounds numeric icon values before checking thresholds', async () => {
    await render(
      {
        at10m: 5,
        at80m: 19.5,
        at120m: 30,
      },
      createCard(
        new Map<number, string>([
          [10, 'low'],
          [20, 'high'],
        ]),
        'at10m',
      ),
    );

    expect(displayedIcon()).toContain('high');
  });

  it('uses the first numeric icon as the fallback below its threshold', async () => {
    await render(
      {
        at10m: 20,
        at80m: 5,
        at120m: 25,
      },
      createCard(
        new Map<number, string>([
          [10, 'low'],
          [20, 'high'],
        ]),
        'at10m',
      ),
    );

    expect(displayedIcon()).toContain('low');
  });

  it('uses a numeric property when the value is not a complete height object', async () => {
    await render(
      { at10m: 25 },
      createCard(
        new Map<number, string>([
          [10, 'low'],
          [20, 'high'],
        ]),
        'at10m',
      ),
    );

    expect(displayedIcon()).toContain('high');
  });

  it('selects boolean icons from an object property', async () => {
    await render(
      { isDay: true },
      createCard(
        new Map<boolean, string>([
          [true, 'day'],
          [false, 'night'],
        ]),
        'isDay',
      ),
    );

    expect(displayedIcon()).toContain('day');

    await render(
      { isDay: false },
      createCard(
        new Map<boolean, string>([
          [true, 'day'],
          [false, 'night'],
        ]),
        'isDay',
      ),
    );

    expect(displayedIcon()).toContain('night');
  });

  it('uses the fallback when a boolean value has no matching icon', async () => {
    await render({ isDay: false }, createCard(new Map<boolean, string>([[true, 'day']]), 'isDay'));

    expect(displayedIcon()).toContain('fallback');
  });

  it('uses the fallback when the requested icon property does not exist', async () => {
    await render(initialValue, createCard(new Map<number, string>([[10, 'low']]), 'missing'));

    expect(displayedIcon()).toContain('fallback');
  });

  it('uses the fallback when an icon property is requested from a non-object value', async () => {
    await render(15, createCard(new Map<number, string>([[10, 'low']]), 'at10m'));

    expect(displayedIcon()).toContain('fallback');
  });

  it('uses the fallback when no icon thresholds are configured', async () => {
    await render(15, createCard(new Map<number, string>()));

    expect(displayedIcon()).toContain('fallback');
  });

  it('renders a placeholder when the selected altitude has no direction', async () => {
    await render({
      at10m: 20,
      at80m: null,
      at120m: 90,
    });

    expect(fixture.nativeElement.querySelector('.compass .arrow')).toBeNull();
    expect(fixture.nativeElement.querySelector('.compass .placeholder')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.direction .text-morph__value')).toBeNull();
  });

  it('uses the fallback icon when no forecast is available', async () => {
    await render(undefined);

    expect(displayedIcon()).toContain('fallback');
    expect(fixture.nativeElement.querySelector('.compass .arrow')).toBeNull();
  });
});
