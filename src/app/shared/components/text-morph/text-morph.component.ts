import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  untracked,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, throttleTime } from 'rxjs';
import { TextMorph } from 'torph';
import { odometer } from 'torph/plugins/odometer';
import { LocaleService } from '../../../core/services/i10n/i10n.service';
import { SettingsService } from '../../../features/settings/services/settings/settings.service';
import { FontSizeScaleDirective } from '../../directives/font-size-scale/font-size-scale.directive';
import { ANIMATION_UPDATE_THROTTLE_MS } from '../../util/animation/animation.constants';

@Component({
  selector: 'app-text-morph',
  templateUrl: './text-morph.component.html',
  styleUrl: './text-morph.component.scss',
  imports: [FontSizeScaleDirective],
  host: {
    '[class.text-morph--animated]': 'animated()',
  },
})
export class TextMorphComponent implements AfterViewInit, OnDestroy {
  public readonly value = input.required<string | number>();
  public readonly pad = input<number>();
  public readonly suffix = input<string>('');

  @ViewChild('target', { static: true })
  private readonly target!: ElementRef<HTMLElement>;

  private readonly document = inject(DOCUMENT);
  private readonly locale = inject(LocaleService).locale;
  protected readonly animated = inject(SettingsService).select((settings) => settings.app.animations);

  private readonly viewReady = signal(false);
  private readonly valueUpdates = new Subject<void>();

  private morph: TextMorph | null = null;
  private lastValue: string | null = null;

  constructor() {
    this.valueUpdates
      .pipe(
        throttleTime(ANIMATION_UPDATE_THROTTLE_MS, undefined, {
          leading: true,
          trailing: true,
        }),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.morph?.update(this.formatValue()));

    effect(() => {
      if (!this.viewReady()) {
        return;
      }

      const locale = this.locale();
      const animated = this.animated();

      this.morph?.destroy();

      this.morph = new TextMorph({
        element: this.target.nativeElement,
        locale,
        duration: this.getAnimationDuration(),
        disabled: !animated,
        respectReducedMotion: true,
        plugins: [
          {
            ...odometer({ trend: 'auto' }),
            runs: undefined,
          },
        ],
      });

      const value = untracked(() => this.formatValue());

      this.lastValue = value;
      this.morph.update(value);
    });

    effect(() => {
      const value = this.formatValue();
      const ready = this.viewReady();
      const animated = this.animated();

      if (value === this.lastValue) {
        return;
      }

      this.lastValue = value;

      if (!ready) {
        return;
      }

      if (animated) {
        this.valueUpdates.next();
      } else {
        this.morph?.update(value);
      }
    });
  }

  public ngAfterViewInit(): void {
    this.viewReady.set(true);
  }

  public ngOnDestroy(): void {
    this.morph?.destroy();
    this.morph = null;
  }

  private getAnimationDuration(): number {
    const value = this.document.defaultView
      ?.getComputedStyle(this.document.documentElement)
      .getPropertyValue('--animation-duration')
      .trim();

    const match = value?.match(/^(\d*\.?\d+)(ms|s)$/);
    const durationValue = match?.[1];
    const unit = match?.[2];

    if (durationValue === undefined || unit === undefined) {
      return 0;
    }

    const duration = Number(durationValue);

    return unit === 's' ? duration * 1000 : duration;
  }

  private formatValue(): string {
    const value = this.value();

    if (typeof value !== 'number') {
      return value;
    }

    const minimumIntegerDigits = this.pad();

    const options: Intl.NumberFormatOptions = {
      useGrouping: false,
      ...(minimumIntegerDigits === undefined ? {} : { minimumIntegerDigits }),
    };

    return new Intl.NumberFormat(this.locale(), options).format(value);
  }
}
