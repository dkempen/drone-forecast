import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import Dialog from 'bootstrap/js/src/dialog.js';
import { AppSettingsComponent } from '../../components/app-settings/app-settings.component';
import { ForecastSettingsComponent } from '../../components/forecast-settings/forecast-settings.component';

@Component({
  selector: 'app-settings-modal',
  imports: [TranslocoPipe, AppSettingsComponent, ForecastSettingsComponent],
  templateUrl: './settings-modal.component.html',
  styleUrl: './settings-modal.component.scss',
})
export class SettingsModalComponent implements OnDestroy {
  @ViewChild('dialog', { static: true })
  private dialogElement!: ElementRef<HTMLDialogElement>;

  private dialogInstance?: Dialog;

  open(): Promise<void> {
    this.dialogInstance ??= Dialog.getOrCreateInstance(this.dialogElement.nativeElement);

    return this.dialogInstance.show();
  }

  ngOnDestroy(): void {
    this.dialogInstance?.dispose();
  }
}
