import { ComponentFixture, TestBed } from '@angular/core/testing';
import Dialog from 'bootstrap/js/dist/dialog.js';
import { vi } from 'vitest';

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

  afterEach(() => {
    vi.restoreAllMocks();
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

  it('creates a dialog instance when opened', async () => {
    const show = vi.fn().mockResolvedValue(undefined);
    const dispose = vi.fn();
    const instance = { show, dispose } as unknown as Dialog;

    const getOrCreateInstance = vi.spyOn(Dialog, 'getOrCreateInstance').mockReturnValue(instance);

    await fixture.componentInstance.open();

    const dialog = fixture.nativeElement.querySelector('dialog');

    expect(getOrCreateInstance).toHaveBeenCalledOnce();
    expect(getOrCreateInstance).toHaveBeenCalledWith(dialog);
    expect(show).toHaveBeenCalledOnce();
  });

  it('reuses the existing dialog instance when opened repeatedly', async () => {
    const show = vi.fn().mockResolvedValue(undefined);
    const dispose = vi.fn();
    const instance = { show, dispose } as unknown as Dialog;

    const getOrCreateInstance = vi.spyOn(Dialog, 'getOrCreateInstance').mockReturnValue(instance);

    await fixture.componentInstance.open();
    await fixture.componentInstance.open();

    expect(getOrCreateInstance).toHaveBeenCalledOnce();
    expect(show).toHaveBeenCalledTimes(2);
    expect(dispose).not.toHaveBeenCalled();
  });

  it('disposes the previous instance when the dialog element changes', async () => {
    const previousInstance = {
      show: vi.fn(),
      dispose: vi.fn(),
    } as unknown as Dialog;

    const newInstance = {
      show: vi.fn().mockResolvedValue(undefined),
      dispose: vi.fn(),
    } as unknown as Dialog;

    const internals = fixture.componentInstance as unknown as {
      dialogInstance?: Dialog;
      dialogInstanceElement?: HTMLDialogElement;
    };

    internals.dialogInstance = previousInstance;
    internals.dialogInstanceElement = document.createElement('dialog');

    const getOrCreateInstance = vi.spyOn(Dialog, 'getOrCreateInstance').mockReturnValue(newInstance);

    await fixture.componentInstance.open();

    expect(previousInstance.dispose).toHaveBeenCalledOnce();
    expect(getOrCreateInstance).toHaveBeenCalledOnce();
    expect(newInstance.show).toHaveBeenCalledOnce();
  });

  it('disposes the dialog instance when destroyed', async () => {
    const show = vi.fn().mockResolvedValue(undefined);
    const dispose = vi.fn();
    const instance = { show, dispose } as unknown as Dialog;

    vi.spyOn(Dialog, 'getOrCreateInstance').mockReturnValue(instance);

    await fixture.componentInstance.open();
    fixture.destroy();

    expect(dispose).toHaveBeenCalledOnce();
  });
});
