import { NgOptimizedImage } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ForecastDataStatusComponent } from '../../../features/forecast/components/forecast-data-status/forecast-data-status.component';
import { LocationComponent } from '../../../features/forecast/components/location/location.component';
import { SettingsModalComponent } from '../../../features/settings/modals/settings/settings-modal.component';

@Component({
  selector: 'app-header',
  imports: [
    NgOptimizedImage,
    LocationComponent,
    ForecastDataStatusComponent,
    SettingsModalComponent,
    RouterLink,
    TranslocoPipe,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @ViewChild(SettingsModalComponent)
  private settingsModal!: SettingsModalComponent;

  protected openSettings(): void {
    void this.settingsModal.open();
  }
}
