import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, ForecastCard, Forecasts, ForecastType, Unit } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { ForecastValueNumberComponent } from './forecast-value-number.component';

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

describe('ForecastValueNumberComponent', () => {
  let fixture: ComponentFixture<ForecastValueNumberComponent>;
  let forecasts: ReturnType<typeof signal<Forecasts | undefined>>;

  const createCard = (
    type: ForecastType = ForecastType.Precipitation,
    property: ForecastCard['property'] = 'precipitation',
    unit: Unit = Unit.Percent,
  ): ForecastCard => ({
    component: ForecastValueNumberComponent,
    type,
    icon: type === ForecastType.Precipitation ? 'bi-cloud-rain' : 'bi-wind',
    ...(type === ForecastType.Precipitation
      ? {
          icons: new Map<number, string>([
            [0, 'bi-cloud'],
            [10, 'bi-cloud-drizzle'],
            [25, 'bi-cloud-rain'],
            [50, 'bi-cloud-rain-heavy'],
          ]),
        }
      : {}),
    unit,
    property,
  });

  const render = async (data: Partial<Forecasts>, card: ForecastCard): Promise<void> => {
    forecasts.set(data as Forecasts);

    fixture = TestBed.createComponent(ForecastValueNumberComponent);
    fixture.componentRef.setInput('card', card);
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const displayedValue = (): string =>
    fixture.nativeElement.querySelector('.text-morph__value')?.textContent?.trim() ?? '';

  const displayedSuffix = (): string =>
    fixture.nativeElement.querySelector('.text-morph__suffix')?.textContent?.trim() ?? '';

  const displayedIcon = (): string =>
    fixture.nativeElement.querySelector('.icon-transition__glyph')?.getAttribute('class') ?? '';

  beforeEach(async () => {
    localStorage.removeItem('settings');

    forecasts = signal<Forecasts | undefined>(undefined);

    await TestBed.configureTestingModule({
      imports: [ForecastValueNumberComponent],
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
    localStorage.removeItem('settings');
  });

  it('renders the rounded forecast value and translated unit', async () => {
    await render(
      {
        precipitation: {
          value: 32.4,
          conclusion: Conclusion.Good,
        },
      },
      createCard(),
    );

    expect(displayedValue()).toBe('32');
    expect(displayedSuffix()).toBe('%');
  });

  it('renders the icon matching the numeric threshold', async () => {
    await render(
      {
        precipitation: {
          value: 32.4,
          conclusion: Conclusion.Good,
        },
      },
      createCard(),
    );

    expect(displayedIcon()).toContain('bi-cloud-rain');
  });

  it('updates the rendered value and conclusion when forecast data changes', async () => {
    await render(
      {
        precipitation: {
          value: 32.4,
          conclusion: Conclusion.Good,
        },
      },
      createCard(),
    );

    forecasts.set({
      precipitation: {
        value: 60,
        conclusion: Conclusion.Poor,
      },
    } as Forecasts);

    TestBed.tick();
    fixture.detectChanges();

    expect(displayedValue()).toBe('60');
    expect(fixture.nativeElement.querySelector('article')?.classList).toContain('theme-danger');
  });

  it('displays the unavailable message when the forecast value is null', async () => {
    await render(
      {
        precipitation: {
          value: null,
          conclusion: Conclusion.Unknown,
        },
      },
      createCard(),
    );

    expect(fixture.nativeElement.querySelector('.text-morph__value')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Not available');
  });

  it('labels wind gusts with their available 10m measurement height', async () => {
    TestBed.inject(SettingsService).updateAppSettings({ assessmentAltitude: 80 });

    await render(
      {
        windGusts: {
          value: 40,
          conclusion: Conclusion.Fair,
        },
      },
      createCard(ForecastType.WindGusts, 'windGusts', Unit.KilometersPerHour),
    );

    expect(fixture.nativeElement.querySelector('.measurement-altitude')?.textContent.trim()).toBe('10m');
    expect(displayedValue()).toBe('40');
    expect(displayedSuffix()).toBe('km/h');
  });
});
