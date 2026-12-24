import { ComponentFixture, TestBed } from '@angular/core/testing';
import Dialog from 'bootstrap/js/dist/dialog.js';
import { vi } from 'vitest';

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
    const show = vi.fn().mockResolvedValue(undefined);
    const dispose = vi.fn();
    const instance = { show, dispose } as unknown as Dialog;

    const getOrCreateInstance = vi.spyOn(Dialog, 'getOrCreateInstance').mockReturnValue(instance);

    const button = fixture.nativeElement.querySelector('button.settings') as HTMLButtonElement;
    button.click();

    const dialog = fixture.nativeElement.querySelector('app-settings-modal dialog');

    expect(getOrCreateInstance).toHaveBeenCalledOnce();
    expect(getOrCreateInstance).toHaveBeenCalledWith(dialog);
    expect(show).toHaveBeenCalledOnce();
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
