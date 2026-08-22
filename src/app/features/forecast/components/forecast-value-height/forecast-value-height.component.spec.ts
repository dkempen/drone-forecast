import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType, Unit } from '../../models/forecast';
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
    setInput(fixture, 'card', {
      component: ForecastValueHeightComponent,
      type: ForecastType.WindSpeed,
      icon: 'bi-wind',
      unit: Unit.KilometersPerHour,
      property: 'windSpeed',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
