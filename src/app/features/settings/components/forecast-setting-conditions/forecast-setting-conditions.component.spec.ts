import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../../forecast/models/forecast';
import { WeatherCode, weatherCodeDisplayNames } from '../../../forecast/models/weather';
import { ForecastSettingConditions, ForecastSettingType } from '../../models/forecast-settings';
import { ForecastSettingConditionsComponent } from './forecast-setting-conditions.component';

describe('ForecastSettingConditionsComponent', () => {
  let fixture: ComponentFixture<ForecastSettingConditionsComponent>;

  const setting: ForecastSettingConditions = {
    setting: ForecastSettingType.Conditions,
    forecast: ForecastType.Conditions,
    show: true,
    fair: [WeatherCode.RainSlight],
    poor: [WeatherCode.Thunderstorm],
  };

  const conditionSelect = (type: 'fair' | 'poor'): HTMLElement => {
    const selects = fixture.nativeElement.querySelectorAll('ng-select') as NodeListOf<HTMLElement>;
    const select = selects.item(type === 'fair' ? 0 : 1);

    if (!select) {
      throw new Error(`${type} condition selector was not found.`);
    }

    return select;
  };

  const toggleSelect = async (type: 'fair' | 'poor'): Promise<void> => {
    const container = conditionSelect(type).querySelector('.ng-select-container') as HTMLElement | null;

    if (!container) {
      throw new Error(`${type} condition selector container was not found.`);
    }

    container.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const dropdownOptions = (): HTMLElement[] => {
    const panel = document.querySelector('.ng-dropdown-panel') as HTMLElement | null;

    return panel ? Array.from(panel.querySelectorAll('.ng-option') as NodeListOf<HTMLElement>) : [];
  };

  const option = (text: string): HTMLElement | undefined =>
    dropdownOptions().find((item) => item.textContent?.trim() === text);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingConditionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingConditionsComponent);
    setInput(fixture, 'setting', setting);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('keeps fair and poor weather selections mutually exclusive', async () => {
    await toggleSelect('fair');

    const fairOption = option('Slight rain');

    expect(fairOption).toBeDefined();
    expect(fairOption?.classList).toContain('ng-option-selected');
    expect(option('Thunderstorm')).toBeUndefined();

    await toggleSelect('fair');
    await toggleSelect('poor');

    const poorOption = option('Thunderstorm');

    expect(poorOption).toBeDefined();
    expect(poorOption?.classList).toContain('ng-option-selected');
    expect(option('Slight rain')).toBeUndefined();
  });

  it('associates accessible labels with the fair and poor condition selectors', () => {
    const fairLabel = fixture.nativeElement.querySelector('label[for="fair-conditions"]') as HTMLLabelElement;
    const poorLabel = fixture.nativeElement.querySelector('label[for="poor-conditions"]') as HTMLLabelElement;

    expect(fairLabel.textContent.trim()).toBe('Fair Conditions');
    expect(poorLabel.textContent.trim()).toBe('Poor Conditions');
  });

  it('emits updated weather-code selections when an option is selected', async () => {
    const changes: Partial<ForecastSettingConditions>[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    await toggleSelect('fair');

    const fogOption = option('Fog');

    if (!fogOption) {
      throw new Error('Fog option was not found.');
    }

    fogOption.click();
    fixture.detectChanges();

    expect(changes).toEqual([
      {
        fair: [WeatherCode.RainSlight, WeatherCode.Fog],
      },
    ]);
  });

  it('renders all available translated weather codes when no selections are configured', async () => {
    setInput(fixture, 'setting', {
      setting: ForecastSettingType.Conditions,
      forecast: ForecastType.Conditions,
      show: true,
    } satisfies ForecastSettingConditions);
    fixture.detectChanges();

    await toggleSelect('fair');

    expect(dropdownOptions()).toHaveLength(weatherCodeDisplayNames.size);
    expect(option('Fog')).toBeDefined();
    expect(option('Thunderstorm with heavy hail')).toBeDefined();

    await toggleSelect('fair');
    await toggleSelect('poor');

    expect(dropdownOptions()).toHaveLength(weatherCodeDisplayNames.size);
  });

  it('disables both selectors when the forecast is hidden', () => {
    setInput(fixture, 'setting', {
      ...setting,
      show: false,
    });
    fixture.detectChanges();

    const selects = Array.from(fixture.nativeElement.querySelectorAll('ng-select') as NodeListOf<HTMLElement>);

    expect(selects).toHaveLength(2);
    expect(selects.every((select) => select.classList.contains('ng-select-disabled'))).toBe(true);
  });
});
