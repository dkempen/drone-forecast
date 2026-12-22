import { computed, signal, type Signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { AssessmentAltitude } from '../../../settings/models/app-settings';
import { Settings } from '../../../settings/models/settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import {
  AltitudeValues,
  Conclusion,
  Forecast,
  ForecastCard,
  ForecastType,
  Height,
  Temperature,
  Unit,
} from '../../models/forecast';
import { LimitService } from '../../services/limit/limit.service';
import { ForecastAltitudeValuesComponent } from './forecast-altitude-values.component';

describe('ForecastAltitudeValuesComponent', () => {
  let fixture: ComponentFixture<ForecastAltitudeValuesComponent>;
  let settingsState: WritableSignal<Settings>;
  let conclusionFor: ReturnType<typeof vi.fn>;

  const card: ForecastCard = {
    component: ForecastAltitudeValuesComponent,
    type: ForecastType.WindSpeed,
    icon: 'bi-wind',
    unit: Unit.KilometersPerHour,
    property: 'windSpeed',
  };

  const forecast: Forecast<Height> = {
    conclusion: Conclusion.Good,
    value: { at10m: 12, at80m: 18, at120m: 21 },
  };

  const temperatureCard: ForecastCard = {
    ...card,
    type: ForecastType.Temperature,
    unit: Unit.DegreesCelsius,
    property: 'temperature',
  };

  const temperatureForecast: Forecast<Temperature> = {
    conclusion: Conclusion.Good,
    value: { at2m: 8, at80m: 15, at120m: 13 },
  };

  type ComponentInternals = {
    altitudes: Signal<AssessmentAltitude[]>;
    visible: Signal<boolean>;
    forecast: () => Forecast<AltitudeValues> | null;
    getAltitudeLabel: (altitude: AssessmentAltitude) => string;
    getAltitudeValue: (altitude: AssessmentAltitude) => number | null;
    getAltitudeConclusion: (altitude: AssessmentAltitude) => Conclusion;
    round: (value: number) => number;
  };

  const internals = (): ComponentInternals => fixture.componentInstance as unknown as ComponentInternals;

  beforeEach(async () => {
    settingsState = signal({
      app: {
        assessmentAltitude: 10,
        showOtherAltitudeValues: true,
      },
    } as Settings);

    conclusionFor = vi.fn(() => Conclusion.Fair);

    await TestBed.configureTestingModule({
      imports: [ForecastAltitudeValuesComponent],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            select: (selector: (settings: Settings) => unknown) => computed(() => selector(settingsState())),
          },
        },
        {
          provide: LimitService,
          useValue: {
            conclusionFor,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastAltitudeValuesComponent);

    setInput(fixture, 'card', card);
    setInput(fixture, 'forecast', null);
  });

  it('renders the other altitude values', async () => {
    setInput(fixture, 'forecast', forecast);

    fixture.detectChanges();
    await fixture.whenStable();

    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('.altitude-value__label') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent);

    expect(labels).toEqual(['80m', '120m']);
  });

  it('displays the actual 2m temperature measurement label', () => {
    setInput(fixture, 'card', temperatureCard);
    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, assessmentAltitude: 80 },
    }));
    setInput(fixture, 'forecast', temperatureForecast);

    fixture.detectChanges();

    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('.altitude-value__label') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent);

    expect(labels).toEqual(['2m', '120m']);
    expect(internals().getAltitudeValue(10)).toBe(8);
    expect(internals().getAltitudeConclusion(10)).toBe(Conclusion.Fair);
    expect(conclusionFor).toHaveBeenCalledWith('temperature', temperatureForecast.value, 10);
  });

  it('keeps the 10m label for non-temperature forecasts', () => {
    expect(internals().getAltitudeLabel(10)).toBe('10m');
    expect(internals().getAltitudeLabel(80)).toBe('80m');
    expect(internals().getAltitudeLabel(120)).toBe('120m');
  });

  it('excludes the selected assessment altitude', () => {
    expect(internals().altitudes()).toEqual([80, 120]);

    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, assessmentAltitude: 80 },
    }));

    expect(internals().altitudes()).toEqual([10, 120]);
  });

  it('is visible only when a forecast exists and other altitude values are enabled', () => {
    expect(internals().visible()).toBe(false);

    setInput(fixture, 'forecast', forecast);
    expect(internals().visible()).toBe(true);

    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, showOtherAltitudeValues: false },
    }));

    expect(internals().visible()).toBe(false);

    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, showOtherAltitudeValues: true },
    }));

    expect(internals().visible()).toBe(true);

    setInput(fixture, 'forecast', null);

    expect(internals().visible()).toBe(false);
  });

  it('returns altitude values from the forecast', () => {
    setInput(fixture, 'forecast', forecast);

    expect(internals().getAltitudeValue(10)).toBe(12);
    expect(internals().getAltitudeValue(80)).toBe(18);
    expect(internals().getAltitudeValue(120)).toBe(21);
  });

  it('returns null altitude values when no forecast is available', () => {
    expect(internals().getAltitudeValue(80)).toBeNull();
  });

  it('returns the forecast conclusion for the requested altitude', () => {
    setInput(fixture, 'forecast', forecast);

    expect(internals().getAltitudeConclusion(80)).toBe(Conclusion.Fair);
    expect(conclusionFor).toHaveBeenCalledWith('windSpeed', forecast.value, 80);
  });

  it('returns an unknown conclusion when no forecast is available', () => {
    expect(internals().getAltitudeConclusion(80)).toBe(Conclusion.Unknown);
    expect(conclusionFor).not.toHaveBeenCalled();
  });

  it('rounds numeric values to the nearest integer', () => {
    expect(internals().round(12.4)).toBe(12);
    expect(internals().round(12.5)).toBe(13);
  });
});
