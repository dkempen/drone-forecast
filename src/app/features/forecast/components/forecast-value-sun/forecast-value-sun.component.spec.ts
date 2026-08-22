import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../models/forecast';
import { ForecastValueSunComponent } from './forecast-value-sun.component';

describe('ForecastValueSunComponent', () => {
  let component: ForecastValueSunComponent;
  let fixture: ComponentFixture<ForecastValueSunComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueSunComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueSunComponent);
    component = fixture.componentInstance;
    setInput(fixture, 'card', {
      component: ForecastValueSunComponent,
      type: ForecastType.Sun,
      icon: 'bi-sun',
      property: 'sun',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
