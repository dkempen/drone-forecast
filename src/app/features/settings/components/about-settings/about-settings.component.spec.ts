import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { AboutSettingsComponent } from './about-settings.component';

describe('AboutSettingsComponent', () => {
  let component: AboutSettingsComponent;
  let fixture: ComponentFixture<AboutSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AboutSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the weather and location data sources, licenses and API terms', () => {
    const links = Array.from(fixture.nativeElement.querySelectorAll('a')) as HTMLAnchorElement[];

    expect(
      links.some((link) => link.href === 'https://open-meteo.com/' && link.textContent?.includes('Open-Meteo')),
    ).toBe(true);
    expect(
      links.some(
        (link) =>
          link.href === 'https://creativecommons.org/licenses/by/4.0/' && link.textContent?.includes('CC BY 4.0'),
      ),
    ).toBe(true);
    expect(
      links.some((link) => link.href === 'https://www.geonames.org/' && link.textContent?.includes('GeoNames')),
    ).toBe(true);
    expect(
      links.some(
        (link) =>
          link.href === 'https://open-meteo.com/en/docs/geocoding-api' &&
          link.textContent?.includes('Open-Meteo Geocoding API'),
      ),
    ).toBe(true);
    expect(
      links.some(
        (link) =>
          link.href === 'https://open-meteo.com/en/terms' && link.textContent?.includes('Non-commercial use only'),
      ),
    ).toBe(true);
    expect(links.some((link) => link.textContent?.includes('CC BY-NC'))).toBe(false);
  });

  it('discloses location settings, device coordinates and cached data', () => {
    const privacy = fixture.nativeElement.querySelector('#settings-about-privacy-title')?.parentElement;
    const description = privacy?.textContent ?? '';

    expect(description).toContain('Manually selected locations and favorites');
    expect(description).toContain('browser storage on this device');
    expect(description).toContain('rounded to two decimal places');
    expect(description).toContain('Open-Meteo');
    expect(description).toContain("your browser's memory");
    expect(description).toContain('Location search terms and results');
    expect(description).toContain('forecast data');
    expect(description).toContain('up to seven days');
    expect(description).toContain('offline');
  });

  it('renders the flight-safety disclaimer section', () => {
    expect(fixture.nativeElement.querySelector('#settings-about-safety-title')).not.toBeNull();
  });

  it('uses Development when the build version is undefined', async () => {
    vi.stubGlobal('__APP_VERSION__', undefined);
    vi.resetModules();

    const { APP_VERSION } = await import('../../../../core/version');

    expect(APP_VERSION).toBe('Development');
  });

  it('uses the injected build version when available', async () => {
    vi.stubGlobal('__APP_VERSION__', '1.2.3');
    vi.resetModules();

    const { APP_VERSION } = await import('../../../../core/version');

    expect(APP_VERSION).toBe('1.2.3');
  });
});
