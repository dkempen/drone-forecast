import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AppSettingsComponent } from '../../components/app-settings/app-settings.component';
import { ForecastSettingsComponent } from '../../components/forecast-settings/forecast-settings.component';

@Component({
  selector: 'app-settings-modal',
  imports: [TranslocoPipe, AppSettingsComponent, ForecastSettingsComponent],
  templateUrl: './settings-modal.component.html',
  styleUrl: './settings-modal.component.scss',
})
export class SettingsModalComponent {
  protected readonly activeModal = inject(NgbActiveModal);
}
