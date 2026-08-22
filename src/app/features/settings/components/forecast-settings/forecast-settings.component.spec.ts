import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastSettingsComponent } from './forecast-settings.component';

describe('ForecastSettingsComponent', () => {
  let component: ForecastSettingsComponent;
  let fixture: ComponentFixture<ForecastSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
