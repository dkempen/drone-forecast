import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { Settings } from '../../../settings/models/settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, ForecastType, Unit } from '../../models/forecast';
import { LimitService } from '../../services/limit/limit.service';
import { ForecastAltitudeValuesComponent } from './forecast-altitude-values.component';

describe('ForecastAltitudeValuesComponent', () => {
  let fixture: ComponentFixture<ForecastAltitudeValuesComponent>;
  let settings: Settings;

  beforeEach(async () => {
    settings = {
      app: {
        assessmentAltitude: 10,
        showOtherAltitudeValues: true,
      },
    } as Settings;

    await TestBed.configureTestingModule({
      imports: [ForecastAltitudeValuesComponent],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            select: (selector: (settings: Settings) => unknown) => signal(selector(settings)),
          },
        },
        {
          provide: LimitService,
          useValue: {
            conclusionFor: () => Conclusion.Good,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastAltitudeValuesComponent);
  });

  it('renders the other altitude values', async () => {
    setInput(fixture, 'card', {
      component: ForecastAltitudeValuesComponent,
      type: ForecastType.WindSpeed,
      icon: 'bi-wind',
      unit: Unit.KilometersPerHour,
      property: 'windSpeed',
    });
    setInput(fixture, 'forecast', {
      conclusion: Conclusion.Good,
      value: { at10m: 12, at80m: 18, at120m: 21 },
    });

    fixture.detectChanges();
    await fixture.whenStable();

    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('.altitude-value__label') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent);

    expect(labels).toEqual(['80m', '120m']);
  });
});
