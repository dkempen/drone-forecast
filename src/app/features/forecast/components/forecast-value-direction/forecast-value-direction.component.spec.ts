import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../../../shared/util/test/test.util';
import { ForecastType, Unit } from '../../models/forecast';
import { ForecastValueDirectionComponent } from './forecast-value-direction.component';

describe('ForecastValueDirectionComponent', () => {
  let component: ForecastValueDirectionComponent;
  let fixture: ComponentFixture<ForecastValueDirectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastValueDirectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastValueDirectionComponent);
    component = fixture.componentInstance;
    setInput(fixture, 'card', {
      component: ForecastValueDirectionComponent,
      type: ForecastType.WindDirection,
      icon: 'bi-compass',
      unit: Unit.Degrees,
      property: 'windDirection',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
