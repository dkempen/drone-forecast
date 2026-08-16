import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LocationComponent } from '../../../features/forecast/components/location/location.component';
import { SettingsModalComponent } from '../../../features/settings/modals/settings/settings-modal.component';

@Component({
  selector: 'app-header',
  imports: [LocationComponent, TranslocoPipe, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly modalService = inject(NgbModal);

  openSettings() {
    (document.activeElement as HTMLElement).blur();
    this.modalService.open(SettingsModalComponent, {
      centered: true,
      // size: 'lg',
      fullscreen: 'lg',
    });
  }
}
