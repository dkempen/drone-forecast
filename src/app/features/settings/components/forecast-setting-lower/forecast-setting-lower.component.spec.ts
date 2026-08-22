import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingType } from '../../models/forecast-settings';
import { LowerForecastSettingComponent } from './forecast-setting-lower.component';

describe('ForecastSettingLowerComponent', () => {
  let component: LowerForecastSettingComponent;
  let fixture: ComponentFixture<LowerForecastSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LowerForecastSettingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LowerForecastSettingComponent);
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Lower,
      forecast: ForecastType.Visibility,
      show: true,
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
