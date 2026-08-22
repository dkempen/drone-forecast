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
});
