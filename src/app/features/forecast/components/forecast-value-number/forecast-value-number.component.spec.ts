import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../models/forecast';
import { ForecastValueNumberComponent } from './forecast-value-number.component';

describe('ForecastValueComponent', () => {
  let component: ForecastValueNumberComponent;
  let fixture: ComponentFixture<ForecastValueNumberComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueNumberComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueNumberComponent);
    component = fixture.componentInstance;
    setInput(fixture, 'card', {
      component: ForecastValueNumberComponent,
      type: ForecastType.Precipitation,
      icon: 'bi-cloud-rain',
      property: 'precipitation',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
