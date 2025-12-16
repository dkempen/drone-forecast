import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastValueWeatherComponent } from './forecast-value-weather.component';

describe('ForecastValueWeatherComponent', () => {
  let component: ForecastValueWeatherComponent;
  let fixture: ComponentFixture<ForecastValueWeatherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueWeatherComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ForecastValueWeatherComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
