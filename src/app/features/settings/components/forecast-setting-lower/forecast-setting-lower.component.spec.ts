import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingLower, ForecastSettingType } from '../../models/forecast-settings';
import { LowerForecastSettingComponent } from './forecast-setting-lower.component';

describe('ForecastSettingLowerComponent', () => {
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
      fairLower: 3,
      poorLower: 1,
    } satisfies ForecastSettingLower);

    fixture.detectChanges();
  });

  it('emits the updated fair lower threshold as a whole number', () => {
    const changes: Partial<ForecastSettingLower>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#fair-lower-visibility') as HTMLInputElement;

    expect(input.getAttribute('step')).toBe('1');

    input.value = '2';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([{ fairLower: 2 }]);
  });

  it('rejects fractional threshold values', () => {
    const changes: Partial<ForecastSettingLower>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#fair-lower-visibility') as HTMLInputElement;

    input.value = '2.5';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
    expect(input.value).toBe('3');
  });

  it('emits undefined when the threshold is cleared', () => {
    const changes: Partial<ForecastSettingLower>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#poor-lower-visibility') as HTMLInputElement;

    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toStrictEqual([{ poorLower: undefined }]);
  });

  it('keeps the poor and fair thresholds ordered', () => {
    const changes: Partial<ForecastSettingLower>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const fairLower = fixture.nativeElement.querySelector('#fair-lower-visibility') as HTMLInputElement;
    const poorLower = fixture.nativeElement.querySelector('#poor-lower-visibility') as HTMLInputElement;

    expect(poorLower.getAttribute('min')).toBe('0');
    expect(poorLower.getAttribute('max')).toBe('3');
    expect(fairLower.getAttribute('min')).toBe('1');

    fairLower.value = '0';
    fairLower.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
    expect(fairLower.value).toBe('3');
  });

  it('disables threshold inputs when the setting is hidden', () => {
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Lower,
      forecast: ForecastType.Visibility,
      show: false,
    } satisfies ForecastSettingLower);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;

    expect(inputs.length).toBe(2);
    expect(Array.from(inputs).every((input) => input.disabled)).toBe(true);
  });
});
