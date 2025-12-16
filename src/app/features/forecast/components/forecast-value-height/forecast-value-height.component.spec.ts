import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastValueHeightComponent } from './forecast-value-height.component';

describe('ForecastHeightComponent', () => {
  let component: ForecastValueHeightComponent;
  let fixture: ComponentFixture<ForecastValueHeightComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueHeightComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueHeightComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
