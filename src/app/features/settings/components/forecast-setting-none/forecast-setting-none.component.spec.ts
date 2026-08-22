import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastSettingNoneComponent } from './forecast-setting-none.component';

describe('ForecastSettingNoneComponent', () => {
  let component: ForecastSettingNoneComponent;
  let fixture: ComponentFixture<ForecastSettingNoneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastSettingNoneComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingNoneComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
