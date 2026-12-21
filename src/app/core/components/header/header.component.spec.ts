import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsModalComponent } from '../../../features/settings/modals/settings/settings-modal.component';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the settings modal when the settings button is clicked', () => {
    const open = vi.spyOn(SettingsModalComponent.prototype, 'open').mockResolvedValue(undefined);

    const button = fixture.nativeElement.querySelector('button.settings') as HTMLButtonElement;
    button.click();

    expect(open).toHaveBeenCalledOnce();
  });

  it('provides an accessible name for the settings button', () => {
    const button = fixture.nativeElement.querySelector('button.settings') as HTMLButtonElement;

    expect(button.getAttribute('aria-label')).toBeTruthy();
  });

  it('renders the Drone Forecast logo with alternative text', () => {
    const logo = fixture.nativeElement.querySelector('.logo img') as HTMLImageElement;

    expect(logo).not.toBeNull();
    expect(logo.alt).toBe('Drone Forecast');
  });
});
