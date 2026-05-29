import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { AppSettingsComponent } from '../../components/app-settings/app-settings.component';

@Component({
  selector: 'app-settings-modal',
  imports: [TranslocoPipe, AppSettingsComponent],
  templateUrl: './settings-modal.component.html',
  styleUrl: './settings-modal.component.scss',
})
export class SettingsModalComponent {
  protected readonly activeModal = inject(NgbActiveModal);
  protected readonly limits = inject(LimitService).limits;
}
