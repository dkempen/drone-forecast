import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { WeatherCode, weatherCodeDisplayNames } from '../../../forecast/models/weather';
import { ForecastSettingConditions, ForecastSettingType } from '../../models/forecast-settings';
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
      fair: [WeatherCode.RainSlight],
      poor: [WeatherCode.Thunderstorm],
    } satisfies ForecastSettingConditions);

    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('keeps fair and poor weather selections mutually exclusive', () => {
    const api = component as unknown as {
      availableWeatherCodes: (type: 'fair' | 'poor') => WeatherCode[];
      selectedWeatherCodes: (type: 'fair' | 'poor') => WeatherCode[];
    };

    expect(api.selectedWeatherCodes('fair')).toEqual([WeatherCode.RainSlight]);
    expect(api.selectedWeatherCodes('poor')).toEqual([WeatherCode.Thunderstorm]);

    expect(api.availableWeatherCodes('fair')).not.toContain(WeatherCode.Thunderstorm);
    expect(api.availableWeatherCodes('poor')).not.toContain(WeatherCode.RainSlight);
  });

  it('associates accessible labels with the fair and poor condition selectors', () => {
    const fairLabel = fixture.nativeElement.querySelector('label[for="fair-conditions"]') as HTMLLabelElement;
    const poorLabel = fixture.nativeElement.querySelector('label[for="poor-conditions"]') as HTMLLabelElement;

    expect(fairLabel.textContent.trim()).toBe('Fair Conditions');
    expect(poorLabel.textContent.trim()).toBe('Poor Conditions');
  });

  it('emits updated weather-code selections', () => {
    const changes: Partial<ForecastSettingConditions>[] = [];
    component.valueChange.subscribe((value) => changes.push(value));

    const api = component as unknown as {
      updateCondition: (type: 'fair' | 'poor', values: WeatherCode[]) => void;
    };

    api.updateCondition('fair', [WeatherCode.Fog]);

    expect(changes).toEqual([{ fair: [WeatherCode.Fog] }]);
  });

  it('returns empty selections when no weather codes are configured', () => {
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Conditions,
      forecast: ForecastType.Conditions,
      show: true,
    } satisfies ForecastSettingConditions);

    fixture.detectChanges();

    const api = component as unknown as {
      availableWeatherCodes: (type: 'fair' | 'poor') => WeatherCode[];
      selectedWeatherCodes: (type: 'fair' | 'poor') => WeatherCode[];
    };

    expect(api.selectedWeatherCodes('fair')).toEqual([]);
    expect(api.selectedWeatherCodes('poor')).toEqual([]);
    expect(api.availableWeatherCodes('fair')).toEqual(Array.from(weatherCodeDisplayNames.keys()));
    expect(api.availableWeatherCodes('poor')).toEqual(Array.from(weatherCodeDisplayNames.keys()));
  });

  it('converts weather-code enum names to lower camel case', () => {
    const api = component as unknown as {
      getWeatherType: (value: WeatherCode) => string;
    };

    expect(api.getWeatherType(WeatherCode.Fog)).toBe('fog');
    expect(api.getWeatherType(WeatherCode.ThunderstormWithHeavyHail)).toBe('thunderstormWithHeavyHail');
  });
});
