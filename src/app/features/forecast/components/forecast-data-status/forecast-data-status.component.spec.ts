import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastDataStatusComponent } from './forecast-data-status.component';

describe('ForecastDataStatusComponent', () => {
  let component: ForecastDataStatusComponent;
  let fixture: ComponentFixture<ForecastDataStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastDataStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastDataStatusComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
