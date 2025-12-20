import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastValueDirectionComponent } from './forecast-value-direction.component';

describe('ForecastValueDirectionComponent', () => {
  let component: ForecastValueDirectionComponent;
  let fixture: ComponentFixture<ForecastValueDirectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueDirectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ForecastValueDirectionComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
