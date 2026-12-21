import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastType } from '../../../forecast/models/forecast';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { SettingsService } from '../../services/settings/settings.service';
import { ForecastSettingsComponent } from './forecast-settings.component';

describe('ForecastSettingsComponent', () => {
  let component: ForecastSettingsComponent;
  let fixture: ComponentFixture<ForecastSettingsComponent>;

  beforeEach(async () => {
    localStorage.removeItem('settings');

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

  it('should apply and retain a drone preset until a related limit changes', () => {
    (component as unknown as { selectDrone: (id: string) => void }).selectDrone('DJI Mini 4 Pro');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('DJI Mini 4 Pro');

    TestBed.tick();

    expect(JSON.parse(localStorage.getItem('settings') ?? '{}').drone).toBe('DJI Mini 4 Pro');

    const forecasts = TestBed.inject(LimitService).cardSettings();

    expect(forecasts.find((setting) => setting.forecast === ForecastType.Temperature)).toMatchObject({
      fairLower: -5,
      poorLower: -10,
      fairUpper: 35,
      poorUpper: 40,
    });

    expect(forecasts.find((setting) => setting.forecast === ForecastType.WindSpeed)).toMatchObject({
      fairUpper: 30,
      poorUpper: 38,
    });

    fixture.destroy();

    expect(TestBed.inject(SettingsService).settings().drone).toBe('DJI Mini 4 Pro');

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(TestBed.inject(SettingsService).settings().drone).toBe('DJI Mini 4 Pro');
    expect((component as unknown as { selectedDrone: () => string }).selectedDrone()).toBe('DJI Mini 4 Pro');
    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('DJI Mini 4 Pro');

    (
      component as unknown as {
        updateSetting: (forecast: ForecastType, changes: { fairUpper: number }) => void;
      }
    ).updateSetting(ForecastType.Temperature, { fairUpper: 39 });

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('custom');

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted).not.toHaveProperty('drone');
    expect(TestBed.inject(SettingsService).settings().drone).toBe('custom');

    fixture.destroy();

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('custom');
  });
});
