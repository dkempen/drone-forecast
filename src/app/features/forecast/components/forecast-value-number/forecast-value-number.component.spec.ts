import { ComponentFixture, TestBed } from '@angular/core/testing';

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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
