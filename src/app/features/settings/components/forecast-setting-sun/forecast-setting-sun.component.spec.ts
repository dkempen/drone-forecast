import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingSunComponent } from './forecast-setting-sun.component';

describe('ForecastSettingSunComponent', () => {
  let component: ForecastSettingSunComponent;
  let fixture: ComponentFixture<ForecastSettingSunComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingSunComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingSunComponent);
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Sun,
      forecast: ForecastType.Sun,
      show: true,
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
