import { computed, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { Settings } from '../../../settings/models/settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecast, ForecastCard, ForecastType, Height, Temperature, Unit } from '../../models/forecast';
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

  const labels = (): string[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.altitude-value__label') as NodeListOf<HTMLElement>).map(
      (element) => element.textContent?.trim() ?? '',
    );

  const readings = (): string[] =>
    Array.from(
      fixture.nativeElement.querySelectorAll('.altitude-value__reading .text-morph__value') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent?.trim() ?? '');

  const placeholders = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.altitude-value__placeholder') as NodeListOf<HTMLElement>);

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
    fixture.detectChanges();
  });

  it('renders the other altitude values', async () => {
    setInput(fixture, 'forecast', forecast);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(labels()).toEqual(['80m', '120m']);
    expect(readings()).toEqual(['18', '21']);
  });

  it('renders an individual placeholder for each other altitude while loading', () => {
    expect(labels()).toEqual(['80m', '120m']);
    expect(placeholders()).toHaveLength(2);
    expect(placeholders().every((element) => element.classList.contains('placeholder'))).toBe(true);
  });

  it('displays the actual 2m temperature measurement label', async () => {
    setInput(fixture, 'card', temperatureCard);
    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, assessmentAltitude: 80 },
    }));
    setInput(fixture, 'forecast', temperatureForecast);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(labels()).toEqual(['2m', '120m']);
    expect(readings()).toEqual(['8', '13']);
    expect(conclusionFor).toHaveBeenCalledWith('temperature', temperatureForecast.value, 10);
  });

  it('keeps the 10m label for non-temperature forecasts', async () => {
    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, assessmentAltitude: 80 },
    }));
    setInput(fixture, 'forecast', forecast);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(labels()).toEqual(['10m', '120m']);
  });

  it('excludes the selected assessment altitude', async () => {
    setInput(fixture, 'forecast', forecast);
    fixture.detectChanges();

    expect(labels()).toEqual(['80m', '120m']);

    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, assessmentAltitude: 80 },
    }));
    fixture.detectChanges();

    expect(labels()).toEqual(['10m', '120m']);
  });

  it('is visible whenever other altitude values are enabled', () => {
    expect(fixture.nativeElement.querySelector('.altitude-values')).not.toBeNull();
    expect(placeholders()).toHaveLength(2);

    setInput(fixture, 'forecast', forecast);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.altitude-values')).not.toBeNull();
    expect(placeholders()).toHaveLength(0);

    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, showOtherAltitudeValues: false },
    }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.altitude-values')).toBeNull();

    settingsState.update((settings) => ({
      ...settings,
      app: { ...settings.app, showOtherAltitudeValues: true },
    }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.altitude-values')).not.toBeNull();

    setInput(fixture, 'forecast', null);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.altitude-values')).not.toBeNull();
    expect(placeholders()).toHaveLength(2);
  });

  it('displays the conclusion colour for each altitude', () => {
    setInput(fixture, 'forecast', forecast);
    fixture.detectChanges();

    const values = fixture.nativeElement.querySelectorAll('.altitude-value');

    expect(values).toHaveLength(2);
    expect(values[0].classList).toContain('theme-warning');
    expect(values[1].classList).toContain('theme-warning');
    expect(conclusionFor).toHaveBeenCalledWith('windSpeed', forecast.value, 80);
    expect(conclusionFor).toHaveBeenCalledWith('windSpeed', forecast.value, 120);
  });

  it('uses the secondary colour when the conclusion is unknown', () => {
    conclusionFor.mockReturnValue(Conclusion.Unknown);
    setInput(fixture, 'forecast', forecast);
    fixture.detectChanges();

    const values = fixture.nativeElement.querySelectorAll('.altitude-value');

    expect(values).toHaveLength(2);
    expect(values[0].classList).toContain('theme-secondary');
    expect(values[1].classList).toContain('theme-secondary');
  });

  it('rounds displayed numeric values to the nearest integer', async () => {
    setInput(fixture, 'forecast', {
      ...forecast,
      value: { at10m: 12.4, at80m: 12.5, at120m: 13.6 },
    });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(readings()).toEqual(['13', '14']);
  });
});
