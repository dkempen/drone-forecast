import { ComponentFixture, TestBed } from '@angular/core/testing';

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the weather-data provider, its license and the location-data source', () => {
    const links = Array.from(fixture.nativeElement.querySelectorAll('a')) as HTMLAnchorElement[];

    expect(
      links.some((link) => link.href === 'https://open-meteo.com/' && link.textContent?.includes('Open-Meteo.com')),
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
  });

  it('renders the flight-safety disclaimer section', () => {
    expect(fixture.nativeElement.querySelector('#settings-about-safety-title')).not.toBeNull();
  });
});
