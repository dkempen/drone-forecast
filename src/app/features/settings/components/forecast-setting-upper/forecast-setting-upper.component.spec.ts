import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingType, ForecastSettingUpper } from '../../models/forecast-settings';
import { ForecastSettingUpperComponent } from './forecast-setting-upper.component';

describe('ForecastSettingUpperComponent', () => {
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
      fairUpper: 38,
      poorUpper: 42,
    } satisfies ForecastSettingUpper);

    fixture.detectChanges();
  });

  it('emits the updated upper threshold as a number', () => {
    const changes: Partial<ForecastSettingUpper>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#poor-upper-windSpeed') as HTMLInputElement;

    input.value = '45';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([{ poorUpper: 45 }]);
  });

  it('keeps the poor and fair thresholds ordered', () => {
    const changes: Partial<ForecastSettingUpper>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const fairUpper = fixture.nativeElement.querySelector('#fair-upper-windSpeed') as HTMLInputElement;
    const poorUpper = fixture.nativeElement.querySelector('#poor-upper-windSpeed') as HTMLInputElement;

    expect(fairUpper.getAttribute('step')).toBe('1');
    expect(poorUpper.getAttribute('step')).toBe('1');
    expect(fairUpper.getAttribute('min')).toBe('0');
    expect(fairUpper.getAttribute('max')).toBe('42');
    expect(poorUpper.getAttribute('min')).toBe('38');

    fairUpper.value = '43';
    fairUpper.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
    expect(fairUpper.value).toBe('38');
  });

  it('disables threshold inputs when the setting is hidden', () => {
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Upper,
      forecast: ForecastType.WindSpeed,
      show: false,
    } satisfies ForecastSettingUpper);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;

    expect(Array.from(inputs).every((input) => input.disabled)).toBe(true);
  });
});
