import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsModalComponent } from './settings-modal.component';

describe('SettingsModalComponent', () => {
  let fixture: ComponentFixture<SettingsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsModalComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('renders a dialog with a correctly associated accessible title', () => {
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    const titleId = dialog.getAttribute('aria-labelledby');
    const title = titleId ? fixture.nativeElement.querySelector(`#${titleId}`) : null;

    expect(dialog).not.toBeNull();
    expect(title).not.toBeNull();
    expect(title.textContent.trim()).not.toBe('');
  });

  it('renders all three settings sections', () => {
    expect(fixture.nativeElement.querySelector('app-app-settings')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-forecast-settings')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-about-settings')).not.toBeNull();
  });

  it('provides a close control', () => {
    const closeButton = fixture.nativeElement.querySelector('button[data-bs-dismiss="dialog"]') as HTMLButtonElement;

    expect(closeButton).not.toBeNull();
    expect(closeButton.getAttribute('aria-label')).toBeTruthy();
  });
});
