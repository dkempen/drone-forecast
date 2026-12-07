import { Component, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { LocationComponent } from '../../../features/forecast/components/location/location.component';
import { SettingsModalComponent } from '../../../features/settings/modals/settings/settings-modal.component';

@Component({
  selector: 'app-header',
  imports: [LocationComponent, SettingsModalComponent, TranslocoPipe, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @ViewChild(SettingsModalComponent)
  private settingsModal!: SettingsModalComponent;

  openSettings(): void {
    void this.settingsModal.open();
  }
}
