import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { Conclusion, ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingSun, ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingSunComponent } from './forecast-setting-sun.component';

describe('ForecastSettingSunComponent', () => {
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
      night: Conclusion.Fair,
    } satisfies ForecastSettingSun);

    fixture.detectChanges();
  });

  it('emits the selected night-time conclusion', () => {
    const changes: Partial<ForecastSettingSun>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const select = fixture.nativeElement.querySelector('#sun-night-sun') as HTMLSelectElement;

    select.value = Conclusion.Poor;
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(changes).toEqual([{ night: Conclusion.Poor }]);
  });

  it('uses the good conclusion when the night-time selection is cleared', () => {
    const changes: Partial<ForecastSettingSun>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const select = fixture.nativeElement.querySelector('#sun-night-sun') as HTMLSelectElement;

    select.value = '';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(changes).toEqual([{ night: undefined }]);
  });
});
