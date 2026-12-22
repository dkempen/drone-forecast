import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { AltitudeValues, Conclusion, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastAltitudeValuesComponent } from '../forecast-altitude-values/forecast-altitude-values.component';
import { ForecastValueHeightComponent } from './forecast-value-height.component';

@Component({
  selector: 'app-text-morph',
  template: '',
})
class TextMorphStubComponent {
  readonly value = input.required<string | number>();
  readonly suffix = input('');
}

@Component({
  selector: 'app-forecast-altitude-values',
  template: '',
})
class ForecastAltitudeValuesStubComponent {
  readonly card = input.required();
  readonly forecast = input.required();
}

describe('ForecastValueHeightComponent', () => {
  let fixture: ComponentFixture<ForecastValueHeightComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  beforeEach(async () => {
    localStorage.removeItem('settings');

    forecasts = signal<Forecasts | undefined>({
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
    })
      .overrideComponent(ForecastValueHeightComponent, {
        remove: {
          imports: [TextMorphComponent, ForecastAltitudeValuesComponent],
        },
        add: {
          imports: [TextMorphStubComponent, ForecastAltitudeValuesStubComponent],
        },
      })
      .compileComponents();

    TestBed.inject(SettingsService).updateAppSettings({ assessmentAltitude: 80 });

    fixture = TestBed.createComponent(ForecastValueHeightComponent);

    fixture.componentRef.setInput('card', {
      component: ForecastValueHeightComponent,
      type: ForecastType.WindSpeed,
      icon: 'bi-wind',
      icons: new Map<number, string>([
        [0, 'bi-wind'],
        [20, 'bi-wind-strong'],
      ]),
      iconValue: 'assessmentAltitude',
      unit: Unit.KilometersPerHour,
      property: 'windSpeed',
    });

    fixture.detectChanges();
  });

  it('uses the selected assessment altitude when choosing the icon', () => {
    const component = fixture.componentInstance as unknown as {
      icon: () => string;
      forecast: () => { value: AltitudeValues } | null;
    };

    expect(component.forecast()?.value).toEqual({
      at10m: 5,
      at80m: 19.6,
      at120m: 30,
    });
    expect(component.icon()).toBe('bi-wind-strong');
  });

  it('uses and labels the actual 2m temperature measurement at the 10m assessment option', () => {
    forecasts.set({
      temperature: {
        value: {
          at2m: 8,
          at80m: 18,
          at120m: 21,
        },
        conclusion: Conclusion.Good,
      },
    } as Forecasts);

    TestBed.inject(SettingsService).updateAppSettings({ assessmentAltitude: 10 });

    fixture.componentRef.setInput('card', {
      component: ForecastValueHeightComponent,
      type: ForecastType.Temperature,
      icon: 'bi-thermometer-half',
      icons: new Map<number, string>([
        [0, 'bi-thermometer-snow'],
        [5, 'bi-thermometer-half'],
      ]),
      iconValue: 'assessmentAltitude',
      unit: Unit.DegreesCelsius,
      property: 'temperature',
    });

    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      forecast: () => { value: AltitudeValues } | null;
      getAltitudeValue: (value: AltitudeValues, altitude: 10) => number | null;
      getAssessmentAltitudeLabel: () => string;
      icon: () => string;
    };

    const value = component.forecast()?.value;

    expect(value && component.getAltitudeValue(value, 10)).toBe(8);
    expect(component.icon()).toBe('bi-thermometer-half');
    expect(component.getAssessmentAltitudeLabel()).toBe('2m');
  });
});
