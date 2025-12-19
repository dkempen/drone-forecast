import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastValueSunComponent } from './forecast-value-sun.component';

describe('ForecastValueSunComponent', () => {
  let component: ForecastValueSunComponent;
  let fixture: ComponentFixture<ForecastValueSunComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueSunComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ForecastValueSunComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
