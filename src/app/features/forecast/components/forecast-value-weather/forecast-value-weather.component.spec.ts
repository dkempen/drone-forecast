import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WeatherCode } from '../../models/weather';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastValueWeatherComponent } from './forecast-value-weather.component';

describe('ForecastValueWeatherComponent', () => {
  let fixture: ComponentFixture<ForecastValueWeatherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueWeatherComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: {
            forecasts: signal(undefined),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueWeatherComponent);
  });

  it('maps known weather codes to their display names', () => {
    const component = fixture.componentInstance as unknown as {
      getWeatherType: (value: WeatherCode | null) => string | null;
    };

    expect(component.getWeatherType(WeatherCode.ClearSky)).toBe('clearSky');
    expect(component.getWeatherType(WeatherCode.ThunderstormWithHeavyHail)).toBe('thunderstormWithHeavyHail');
  });

  it('returns no weather type for missing or unknown codes', () => {
    const component = fixture.componentInstance as unknown as {
      getWeatherType: (value: WeatherCode | null) => string | null;
    };

    expect(component.getWeatherType(null)).toBeNull();
    expect(component.getWeatherType(999 as WeatherCode)).toBeNull();
  });

  it('selects the font size based on the translated text length', () => {
    const component = fixture.componentInstance as unknown as {
      getFontSizeClass: (code: string) => string;
    };

    expect(component.getFontSizeClass('1234567890123456789')).toBe('fs-md');
    expect(component.getFontSizeClass('12345678901234')).toBe('fs-lg');
    expect(component.getFontSizeClass('1234567890123')).toBe('fs-xl');
    expect(component.getFontSizeClass('123456789012')).toBe('fs-2xl');
    expect(component.getFontSizeClass('12345678901')).toBe('fs-3xl');
  });
});
