import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DeviceLocationStatus, LocationService } from '../../services/location/location.service';
import { LocationOnboardingComponent } from './location-onboarding.component';

describe('LocationOnboardingComponent', () => {
  let fixture: ComponentFixture<LocationOnboardingComponent>;
  let locationStatus: WritableSignal<DeviceLocationStatus>;
  let requestDeviceLocation: ReturnType<typeof vi.fn>;
  let openLocationPicker: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    locationStatus = signal<DeviceLocationStatus>('idle');
    requestDeviceLocation = vi.fn();
    openLocationPicker = vi.fn();

    await TestBed.configureTestingModule({
      imports: [LocationOnboardingComponent],
      providers: [
        {
          provide: LocationService,
          useValue: {
            deviceLocationStatus: locationStatus.asReadonly(),
            requestDeviceLocation,
            openLocationPicker,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationOnboardingComponent);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows one message and exactly two buttons', () => {
    expect(fixture.nativeElement.querySelectorAll('h2')).toHaveLength(1);
    expect(fixture.nativeElement.querySelectorAll('button')).toHaveLength(2);
  });

  it('requests device location from the primary button', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    button.click();

    expect(requestDeviceLocation).toHaveBeenCalledOnce();
  });

  it('opens the location picker from the secondary button', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;

    buttons[1].click();

    expect(openLocationPicker).toHaveBeenCalledOnce();
  });

  it('shows a loading indicator and disables the primary button while requesting', () => {
    locationStatus.set('loading');
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;

    expect(buttons[0].disabled).toBe(true);
    expect(buttons[0].getAttribute('aria-busy')).toBe('true');
    expect(buttons[0].querySelector('.spinner-border')).not.toBeNull();
    expect(buttons[1].disabled).toBe(false);
  });

  it('enables retry after a failed location request', () => {
    locationStatus.set('denied');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-busy')).toBe('false');
  });
});
