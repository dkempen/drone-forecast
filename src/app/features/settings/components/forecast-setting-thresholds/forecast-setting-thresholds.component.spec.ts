import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { ForecastSettingThresholds, ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingThresholdsComponent } from './forecast-setting-thresholds.component';

describe('ForecastSettingThresholdsComponent', () => {
  let fixture: ComponentFixture<ForecastSettingThresholdsComponent>;

  const temperatureSetting: ForecastSettingThresholds = {
    setting: ForecastSettingType.Thresholds,
    forecast: ForecastType.Temperature,
    show: true,
    thresholds: {
      lower: { fair: 3, poor: 0 },
      upper: { fair: 35, poor: 40 },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingThresholdsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingThresholdsComponent);
    setInput(fixture, 'setting', temperatureSetting);
    fixture.detectChanges();
  });

  it('renders the configured threshold inputs with accessible names', () => {
    const inputs = Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];

    expect(inputs).toHaveLength(4);
    expect(fixture.nativeElement.querySelector('#fair-lower-temperature')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#fair-upper-temperature')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#poor-lower-temperature')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#poor-upper-temperature')).not.toBeNull();

    expect(inputs[0].getAttribute('step')).toBe('1');
    expect(inputs[0].getAttribute('aria-labelledby')).toBe(
      'forecast-label-temperature fair-heading fair-lower-heading',
    );
  });

  it('emits updated nested threshold values while preserving the other values', () => {
    const changes: Partial<ForecastSettingThresholds>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#fair-upper-temperature') as HTMLInputElement;

    input.value = '30';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([
      {
        thresholds: {
          lower: { fair: 3, poor: 0 },
          upper: { fair: 30, poor: 40 },
        },
      },
    ]);
  });

  it('rejects fractional threshold values', () => {
    const changes: Partial<ForecastSettingThresholds>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;

    input.value = '1.5';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
    expect(input.value).toBe('0');
  });

  it('keeps thresholds ordered', () => {
    const poorLower = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;
    const fairLower = fixture.nativeElement.querySelector('#fair-lower-temperature') as HTMLInputElement;
    const fairUpper = fixture.nativeElement.querySelector('#fair-upper-temperature') as HTMLInputElement;
    const poorUpper = fixture.nativeElement.querySelector('#poor-upper-temperature') as HTMLInputElement;

    expect(poorLower.getAttribute('min')).toBeNull();
    expect(poorLower.getAttribute('max')).toBe('3');
    expect(fairLower.getAttribute('min')).toBe('0');
    expect(fairLower.getAttribute('max')).toBe('35');
    expect(fairUpper.getAttribute('min')).toBe('3');
    expect(fairUpper.getAttribute('max')).toBe('40');
    expect(poorUpper.getAttribute('min')).toBe('35');
    expect(poorUpper.getAttribute('max')).toBeNull();

    const changes: Partial<ForecastSettingThresholds>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    fairUpper.value = '2';
    fairUpper.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
    expect(fairUpper.value).toBe('35');
  });

  it('allows negative temperature thresholds', () => {
    const changes: Partial<ForecastSettingThresholds>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;

    input.value = '-5';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(input.validity.rangeUnderflow).toBe(false);
    expect(changes).toEqual([
      {
        thresholds: {
          lower: { fair: 3, poor: -5 },
          upper: { fair: 35, poor: 40 },
        },
      },
    ]);
  });

  it('emits the nested thresholds without a cleared value', () => {
    const changes: Partial<ForecastSettingThresholds>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;

    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([
      {
        thresholds: {
          lower: { fair: 3 },
          upper: { fair: 35, poor: 40 },
        },
      },
    ]);
  });

  it('ignores incomplete numeric input instead of treating it as a cleared value', () => {
    const changes: Partial<ForecastSettingThresholds>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    const input = fixture.nativeElement.querySelector('#poor-lower-temperature') as HTMLInputElement;

    Object.defineProperty(input, 'validity', {
      configurable: true,
      value: {
        badInput: true,
        rangeUnderflow: false,
        rangeOverflow: false,
        stepMismatch: false,
      },
    });

    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(changes).toEqual([]);
  });

  it('renders only the configured threshold directions', () => {
    setInput(fixture, 'setting', {
      ...temperatureSetting,
      thresholds: {
        lower: { fair: 3, poor: 0 },
      },
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('input')).toHaveLength(2);
    expect(fixture.nativeElement.querySelector('#fair-upper-temperature')).toBeNull();
    expect(fixture.nativeElement.querySelector('#poor-upper-temperature')).toBeNull();
  });

  it('uses zero as the minimum for non-temperature thresholds', () => {
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Thresholds,
      forecast: ForecastType.Visibility,
      show: true,
      thresholds: {
        lower: { fair: 3, poor: 1 },
      },
    });
    fixture.detectChanges();

    const poorLower = fixture.nativeElement.querySelector('#poor-lower-visibility') as HTMLInputElement;
    const fairLower = fixture.nativeElement.querySelector('#fair-lower-visibility') as HTMLInputElement;

    expect(poorLower.getAttribute('min')).toBe('0');
    expect(poorLower.getAttribute('max')).toBe('3');
    expect(fairLower.getAttribute('min')).toBe('1');
  });

  it('disables threshold inputs when the setting is hidden', () => {
    setInput(fixture, 'setting', {
      ...temperatureSetting,
      show: false,
    });
    fixture.detectChanges();

    const inputs = Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];

    expect(inputs.every((input) => input.disabled)).toBe(true);
  });
});
