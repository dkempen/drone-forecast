import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, ForecastCard, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastAltitudeValuesComponent } from '../forecast-altitude-values/forecast-altitude-values.component';
import { ForecastValueHeightComponent } from './forecast-value-height.component';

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
}

describe('ForecastValueHeightComponent', () => {
  let fixture: ComponentFixture<ForecastValueHeightComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  const createCard = (
    type: ForecastType,
    property: ForecastCard['property'],
    icon: string,
    unit: Unit,
    icons: ReadonlyMap<number, string>,
  ): ForecastCard => ({
    component: ForecastValueHeightComponent,
    type,
    icon,
    icons,
    iconValue: 'assessmentAltitude',
    unit,
    property,
  });

  const render = async (value: object, card: ForecastCard): Promise<void> => {
    forecasts.set({
      [card.property]: {
        value,
        conclusion: Conclusion.Good,
      },
    } as unknown as Forecasts);

    fixture = TestBed.createComponent(ForecastValueHeightComponent);
    fixture.componentRef.setInput('card', card);
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const displayedValue = (): string =>
    fixture.nativeElement.querySelector('.text-morph__value')?.textContent?.trim() ?? '';

  const displayedSuffix = (): string =>
    fixture.nativeElement.querySelector('.text-morph__suffix')?.textContent?.trim() ?? '';

  const displayedIcon = (): string =>
    fixture.nativeElement.querySelector('.icon-transition__glyph')?.getAttribute('class') ?? '';

  beforeEach(async () => {
    localStorage.removeItem('settings');

    forecasts = signal<Forecasts | undefined>(undefined);

    await TestBed.configureTestingModule({
      imports: [ForecastValueHeightComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: { forecasts },
        },
      ],
    })
      .overrideComponent(ForecastValueHeightComponent, {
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

  it('renders the selected assessment altitude, rounded value and matching icon', async () => {
    await render(
      {
        at10m: 5,
        at80m: 19.6,
        at120m: 30,
      },
      createCard(
        ForecastType.WindSpeed,
        'windSpeed',
        'bi-wind',
        Unit.KilometersPerHour,
        new Map<number, string>([
          [0, 'bi-wind'],
          [20, 'bi-wind-strong'],
        ]),
      ),
    );

    expect(fixture.nativeElement.querySelector('.flight-altitude')?.textContent.trim()).toBe('80m');
    expect(displayedValue()).toBe('20');
    expect(displayedSuffix()).toBe('km/h');
    expect(displayedIcon()).toContain('bi-wind-strong');
  });

  it('uses the actual 2m temperature measurement for the 10m assessment option', async () => {
    TestBed.inject(SettingsService).updateAppSettings({ assessmentAltitude: 10 });

    await render(
      {
        at2m: 8,
        at80m: 18,
        at120m: 21,
      },
      createCard(
        ForecastType.Temperature,
        'temperature',
        'bi-thermometer-half',
        Unit.DegreesCelsius,
        new Map<number, string>([
          [0, 'bi-thermometer-snow'],
          [5, 'bi-thermometer-half'],
        ]),
      ),
    );

    expect(displayedValue()).toBe('8');
    expect(displayedSuffix()).toBe('°C');
    expect(fixture.nativeElement.querySelector('.flight-altitude')).toBeNull();
    expect(displayedIcon()).toContain('bi-thermometer-half');
  });

  it('displays an unavailable message when the selected altitude has no measurement', async () => {
    await render(
      {
        at10m: 5,
        at80m: null,
        at120m: 30,
      },
      createCard(
        ForecastType.WindSpeed,
        'windSpeed',
        'bi-wind',
        Unit.KilometersPerHour,
        new Map<number, string>([
          [0, 'bi-wind'],
          [20, 'bi-wind-strong'],
        ]),
      ),
    );

    expect(fixture.nativeElement.querySelector('.text-morph__value')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Not available');
  });
});
