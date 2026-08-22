import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType } from '../../models/forecast';
import { ForecastValueWeatherComponent } from './forecast-value-weather.component';

describe('ForecastValueWeatherComponent', () => {
  let component: ForecastValueWeatherComponent;
  let fixture: ComponentFixture<ForecastValueWeatherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueWeatherComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueWeatherComponent);
    component = fixture.componentInstance;
    setInput(fixture, 'card', {
      component: ForecastValueWeatherComponent,
      type: ForecastType.Conditions,
      icon: 'bi-cloud-sun',
      property: 'weatherCode',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
