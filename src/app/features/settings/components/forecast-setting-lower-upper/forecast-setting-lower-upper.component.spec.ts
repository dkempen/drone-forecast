import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingLowerUpper, ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingLowerUpperComponent } from './forecast-setting-lower-upper.component';

describe('ForecastSettingLowerUpperComponent', () => {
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
      fairLower: 3,
      fairUpper: 35,
      poorLower: 0,
      poorUpper: 40,
    } satisfies ForecastSettingLowerUpper);

    fixture.detectChanges();
  });

  it('emits changes for the correct lower and upper thresholds', () => {
    const changes: Partial<ForecastSettingLowerUpper>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const fairLower = fixture.nativeElement.querySelector('#fair-lower-temperature') as HTMLInputElement;
    const poorUpper = fixture.nativeElement.querySelector('#poor-upper-temperature') as HTMLInputElement;

    fairLower.value = '5';
    fairLower.dispatchEvent(new Event('input', { bubbles: true }));

    poorUpper.value = '42';
    poorUpper.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([{ fairLower: 5 }, { poorUpper: 42 }]);
  });

  it('keeps all four thresholds in ascending order', () => {
    const fairLower = fixture.nativeElement.querySelector('#fair-lower-temperature') as HTMLInputElement;
    const fairUpper = fixture.nativeElement.querySelector('#fair-upper-temperature') as HTMLInputElement;
    const poorLower = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;
    const poorUpper = fixture.nativeElement.querySelector('#poor-upper-temperature') as HTMLInputElement;

    expect([fairLower, fairUpper, poorLower, poorUpper].every((input) => input.getAttribute('step') === '1')).toBe(
      true,
    );
    expect(poorLower.getAttribute('max')).toBe('3');
    expect(fairLower.getAttribute('min')).toBe('0');
    expect(fairLower.getAttribute('max')).toBe('35');
    expect(fairUpper.getAttribute('min')).toBe('3');
    expect(fairUpper.getAttribute('max')).toBe('40');
    expect(poorUpper.getAttribute('min')).toBe('35');
  });

  it('allows negative temperature thresholds while preserving their order', () => {
    const changes: Partial<ForecastSettingLowerUpper>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => {
      changes.push(value);

      setInput(fixture, 'setting', {
        ...fixture.componentInstance.setting(),
        ...value,
      });
      fixture.detectChanges();
    });

    const poorLower = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;
    const fairLower = fixture.nativeElement.querySelector('#fair-lower-temperature') as HTMLInputElement;

    expect(poorLower.getAttribute('min')).toBeNull();

    poorLower.value = '-5';
    poorLower.dispatchEvent(new Event('input', { bubbles: true }));

    expect(fairLower.getAttribute('min')).toBe('-5');

    fairLower.value = '-5';
    fairLower.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([{ poorLower: -5 }, { fairLower: -5 }]);
    expect(fairLower.validity.rangeUnderflow).toBe(false);
  });

  it('rejects a fair lower threshold above the fair upper threshold', () => {
    const changes: Partial<ForecastSettingLowerUpper>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const fairLower = fixture.nativeElement.querySelector('#fair-lower-temperature') as HTMLInputElement;

    fairLower.value = '36';
    fairLower.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
    expect(fairLower.value).toBe('3');
  });

  it('disables all threshold inputs when the setting is hidden', () => {
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.LowerUpper,
      forecast: ForecastType.Temperature,
      show: false,
    } satisfies ForecastSettingLowerUpper);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;

    expect(inputs.length).toBe(4);
    expect(Array.from(inputs).every((input) => input.disabled)).toBe(true);
  });
});
