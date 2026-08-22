import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingLowerUpperComponent } from './forecast-setting-lower-upper.component';

describe('ForecastSettingLowerUpperComponent', () => {
  let component: ForecastSettingLowerUpperComponent;
  let fixture: ComponentFixture<ForecastSettingLowerUpperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingLowerUpperComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingLowerUpperComponent);
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.LowerUpper,
      forecast: ForecastType.Temperature,
      show: true,
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
