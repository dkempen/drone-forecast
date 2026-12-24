import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecasts, ForecastType } from '../../models/forecast';
import { WeatherCode } from '../../models/weather';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastValueWeatherComponent } from './forecast-value-weather.component';

vi.mock('torph', () => ({
  TextMorph: class {
    private readonly element: HTMLElement;

    public constructor({ element }: { element: HTMLElement }) {
      this.element = element;
    }

    public update(value: string): void {
      this.element.textContent = value;
    }

    public destroy(): void {}
  },
}));

vi.mock('torph/plugins/odometer', () => ({
  odometer: () => ({
    name: 'odometer',
    runs: undefined,
  }),
}));

describe('ForecastValueWeatherComponent', () => {
  let fixture: ComponentFixture<ForecastValueWeatherComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  const render = async (value: WeatherCode | null): Promise<void> => {
    forecasts.set({
      weatherCode: {
        value,
        conclusion: Conclusion.Good,
      },
    } as Forecasts);

    fixture = TestBed.createComponent(ForecastValueWeatherComponent);
    fixture.componentRef.setInput('card', {
      component: ForecastValueWeatherComponent,
      type: ForecastType.Conditions,
      icon: 'bi-cloud',
      property: 'weatherCode',
    });
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const displayedText = (): string =>
    fixture.nativeElement.querySelector('.text-morph__value')?.textContent?.trim() ?? '';

  beforeEach(async () => {
    forecasts = signal<Forecasts | undefined>(undefined);

    await TestBed.configureTestingModule({
      imports: [ForecastValueWeatherComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: { forecasts },
        },
      ],
    }).compileComponents();

    TestBed.inject(SettingsService).updateAppSettings({ animations: false });
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it.each([
    { code: WeatherCode.DepositingRimeFog, text: 'Depositing rime fog', fontClass: 'fs-md' },
    { code: WeatherCode.RainShowerSlight, text: 'Slight rain shower', fontClass: 'fs-lg' },
    { code: WeatherCode.PartlyCloudy, text: 'Partly cloudy', fontClass: 'fs-xl' },
    { code: WeatherCode.MainlyClear, text: 'Mainly clear', fontClass: 'fs-2xl' },
    { code: WeatherCode.ClearSky, text: 'Clear sky', fontClass: 'fs-3xl' },
  ])('renders $text with the appropriate font size', async ({ code, text, fontClass }) => {
    await render(code);

    const weatherText = fixture.nativeElement.querySelector('app-text-morph') as HTMLElement;

    expect(displayedText()).toBe(text);
    expect(weatherText.classList).toContain(fontClass);
  });

  it.each([null, 999 as WeatherCode])('displays the unavailable message for weather code %s', async (code) => {
    await render(code);

    expect(fixture.nativeElement.querySelector('.text-morph__value')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Not available');
  });

  it('displays a placeholder when no forecast is available', async () => {
    forecasts.set(undefined);

    fixture = TestBed.createComponent(ForecastValueWeatherComponent);
    fixture.componentRef.setInput('card', {
      component: ForecastValueWeatherComponent,
      type: ForecastType.Conditions,
      icon: 'bi-cloud',
      property: 'weatherCode',
    });
    fixture.detectChanges();
    TestBed.tick();

    expect(fixture.nativeElement.querySelector('.placeholder')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.text-morph__value')).toBeNull();
  });
});
