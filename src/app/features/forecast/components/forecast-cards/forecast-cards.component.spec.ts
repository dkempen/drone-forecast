import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastCardsComponent } from './forecast-cards.component';

describe('ForecastCardsComponent', () => {
  let component: ForecastCardsComponent;
  let fixture: ComponentFixture<ForecastCardsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastCardsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ForecastCardsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
