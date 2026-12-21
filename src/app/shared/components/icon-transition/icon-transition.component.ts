import { Component, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, throttleTime } from 'rxjs';
import { SettingsService } from '../../../features/settings/services/settings/settings.service';
import { ANIMATION_UPDATE_THROTTLE_MS } from '../../util/animation/animation.constants';

@Component({
  selector: 'app-icon-transition',
  templateUrl: './icon-transition.component.html',
  styleUrl: './icon-transition.component.scss',
  host: {
    'aria-hidden': 'true',
  },
})
export class IconTransitionComponent {
  public readonly icon = input<string | null | undefined>(null);

  protected readonly displayedIcon = signal<string | null>(null);
  protected readonly isTransitioning = signal(false);
  protected readonly animations = inject(SettingsService).select((settings) => settings.app.animations);

  private readonly iconUpdates = new Subject<string | null | undefined>();
  private hasInitialIcon = false;

  constructor() {
    this.iconUpdates
      .pipe(
        throttleTime(ANIMATION_UPDATE_THROTTLE_MS, undefined, {
          leading: true,
          trailing: true,
        }),
        takeUntilDestroyed(),
      )
      .subscribe((icon) => {
        const previousIcon = this.displayedIcon();

        this.isTransitioning.set(this.animations() && !!previousIcon && !!icon && previousIcon !== icon);
        this.displayedIcon.set(icon ?? null);
      });

    effect(() => {
      const icon = this.icon();

      if (!icon) {
        if (this.hasInitialIcon) {
          this.iconUpdates.next(null);
        }

        return;
      }

      if (!this.hasInitialIcon) {
        this.hasInitialIcon = true;
        this.displayedIcon.set(icon);
        return;
      }

      this.iconUpdates.next(icon);
    });
  }

  protected onAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'icon-fade-in') {
      this.isTransitioning.set(false);
    }
  }
}
