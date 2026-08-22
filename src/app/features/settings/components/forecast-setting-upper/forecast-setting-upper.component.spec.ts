import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingUpperComponent } from './forecast-setting-upper.component';

describe('ForecastSettingUpperComponent', () => {
  let component: ForecastSettingUpperComponent;
  let fixture: ComponentFixture<ForecastSettingUpperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingUpperComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingUpperComponent);
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Upper,
      forecast: ForecastType.WindSpeed,
      show: true,
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
