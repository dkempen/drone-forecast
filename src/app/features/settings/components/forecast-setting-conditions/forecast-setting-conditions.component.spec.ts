import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingConditionsComponent } from './forecast-setting-conditions.component';

describe('ForecastSettingConditionsComponent', () => {
  let component: ForecastSettingConditionsComponent;
  let fixture: ComponentFixture<ForecastSettingConditionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingConditionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingConditionsComponent);
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Conditions,
      forecast: ForecastType.Conditions,
      show: true,
    });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
