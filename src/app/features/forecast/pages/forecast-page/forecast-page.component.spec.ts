import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimePickerComponent } from '../../components/time-picker/time-picker.component';
import { ForecastPageComponent } from './forecast-page.component';

describe('ForecastPageComponent', () => {
  let component: ForecastPageComponent;
  let fixture: ComponentFixture<ForecastPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastPageComponent],
    })
      .overrideComponent(TimePickerComponent, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(ForecastPageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('provides a page-level heading', () => {
    const headings = fixture.nativeElement.querySelectorAll('h1');

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent.trim()).toBe('Drone Forecast');
  });

  it('keeps the forecast dashboard visible regardless of location availability', () => {
    expect(fixture.nativeElement.querySelector('app-summary-card')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-forecast-cards')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-time-picker')).not.toBeNull();
  });
});
