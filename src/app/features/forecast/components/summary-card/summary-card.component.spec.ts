import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Conclusion } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { DeviceLocationStatus, LocationService } from '../../services/location/location.service';
import { SummaryCardComponent } from './summary-card.component';

describe('SummaryCardComponent', () => {
  let fixture: ComponentFixture<SummaryCardComponent>;
  let conclusion: WritableSignal<Conclusion>;
  let hasLocation: WritableSignal<boolean>;
  let isCheckingInitialLocation: WritableSignal<boolean>;
  let deviceLocationStatus: WritableSignal<DeviceLocationStatus>;

  beforeEach(async () => {
    conclusion = signal(Conclusion.Unknown);
    hasLocation = signal(false);
    isCheckingInitialLocation = signal(false);
    deviceLocationStatus = signal<DeviceLocationStatus>('idle');

    await TestBed.configureTestingModule({
      imports: [SummaryCardComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: {
            conclusion: conclusion.asReadonly(),
          },
        },
        {
          provide: LocationService,
          useValue: {
            hasLocation: hasLocation.asReadonly(),
            isCheckingInitialLocation: isCheckingInitialLocation.asReadonly(),
            deviceLocationStatus: deviceLocationStatus.asReadonly(),
            requestDeviceLocation: () => {},
            openLocationPicker: () => {},
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCardComponent);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows location onboarding when no location is available', () => {
    expect(fixture.nativeElement.querySelector('app-location-onboarding')).not.toBeNull();
  });

  it('keeps the summary loading state during the initial permission check', () => {
    isCheckingInitialLocation.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-location-onboarding')).toBeNull();
    expect(fixture.nativeElement.querySelector('.placeholder-pulse')).not.toBeNull();
  });

  it('shows the regular summary when a location is available', () => {
    hasLocation.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-location-onboarding')).toBeNull();
    expect(fixture.nativeElement.querySelector('.btn-solid')).not.toBeNull();
  });

  it.each([
    { value: Conclusion.Good, expectedIcon: 'bi-hand-thumbs-up' },
    { value: Conclusion.Fair, expectedIcon: 'bi-exclamation-triangle' },
    { value: Conclusion.Poor, expectedIcon: 'bi-x-octagon' },
  ])('shows the matching icon for $value', ({ value, expectedIcon }) => {
    hasLocation.set(true);
    conclusion.set(value);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(`app-icon-transition i.${expectedIcon}`)).not.toBeNull();
  });

  it('does not show an icon for an unknown conclusion', () => {
    hasLocation.set(true);
    conclusion.set(Conclusion.Unknown);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-icon-transition i')).toBeNull();
  });
});
