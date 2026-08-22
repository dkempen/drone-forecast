import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../models/forecast';
import { ForecastValueNumberComponent } from '../forecast-value-number/forecast-value-number.component';
import { ForecastCardComponent } from './forecast-card.component';

describe('ForecastCardComponent', () => {
  let component: ForecastCardComponent;
  let fixture: ComponentFixture<ForecastCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastCardComponent);
    component = fixture.componentInstance;
    setInput(fixture, 'card', {
      component: ForecastValueNumberComponent,
      type: ForecastType.Precipitation,
      icon: 'bi-cloud-rain',
      property: 'precipitation',
    });
    setInput(fixture, 'forecast', null);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
