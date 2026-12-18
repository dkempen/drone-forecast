import { Component, ElementRef, OnDestroy, viewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import Dialog from 'bootstrap/js/dist/dialog.js';
import { AboutSettingsComponent } from '../../components/about-settings/about-settings.component';
import { AppSettingsComponent } from '../../components/app-settings/app-settings.component';
import { ForecastSettingsComponent } from '../../components/forecast-settings/forecast-settings.component';

@Component({
  selector: 'app-settings-modal',
  imports: [TranslocoPipe, AppSettingsComponent, ForecastSettingsComponent, AboutSettingsComponent],
  templateUrl: './settings-modal.component.html',
  styleUrl: './settings-modal.component.scss',
})
export class SettingsModalComponent implements OnDestroy {
  private readonly dialogElement = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  private dialogInstance?: Dialog;
  private dialogInstanceElement?: HTMLDialogElement;

  open(): Promise<void> {
    const element = this.dialogElement().nativeElement;
    let instance = this.dialogInstance;

    if (!instance || this.dialogInstanceElement !== element) {
      instance?.dispose();

      instance = Dialog.getOrCreateInstance(element);
      this.dialogInstance = instance;
      this.dialogInstanceElement = element;
    }

    return instance.show();
  }

  ngOnDestroy(): void {
    this.dialogInstance?.dispose();
  }
}
