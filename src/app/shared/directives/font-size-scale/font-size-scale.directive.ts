import { DOCUMENT } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, OnDestroy, inject } from '@angular/core';
import { SettingsService } from '../../../features/settings/services/settings/settings.service';

@Directive({
  selector: '[appFontSizeScale]',
  standalone: true,
})
export class FontSizeScaleDirective implements AfterViewInit, OnDestroy {
  private readonly element = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly animations = inject(SettingsService).select((settings) => settings.app.animations);

  private observer?: MutationObserver;
  private animation?: Animation;
  private fontSize = 0;

  public ngAfterViewInit(): void {
    const host = this.element.parentElement;
    const view = this.document.defaultView;

    if (!host || !view) return;

    this.fontSize = this.readFontSize();

    this.observer = new view.MutationObserver(() => this.animateSizeChange());
    this.observer.observe(host, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }

  public ngOnDestroy(): void {
    this.observer?.disconnect();
    this.animation?.cancel();
  }

  private animateSizeChange(): void {
    const view = this.document.defaultView;

    if (!view) return;

    const nextSize = this.readFontSize();
    const previousSize = this.fontSize;

    this.fontSize = nextSize;

    if (previousSize <= 0 || nextSize <= 0 || Math.abs(previousSize - nextSize) < 0.01) {
      return;
    }

    const reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!this.animations() || reducedMotion) {
      this.animation?.cancel();
      this.animation = undefined;
      return;
    }

    const currentScale = this.readCurrentScale(view.getComputedStyle(this.element).transform);

    this.animation?.cancel();

    const startScale = currentScale * (previousSize / nextSize);

    if (!Number.isFinite(startScale) || startScale <= 0) return;

    const animation = this.element.animate([{ transform: `scale(${startScale})` }, { transform: 'scale(1)' }], {
      duration: this.readDuration(),
      easing: 'cubic-bezier(0.19, 1, 0.22, 1)',
    });

    this.animation = animation;

    animation.onfinish = () => {
      if (this.animation === animation) {
        this.animation = undefined;
      }
    };
  }

  private readFontSize(): number {
    const view = this.document.defaultView;

    return view ? Number.parseFloat(view.getComputedStyle(this.element).fontSize) : 0;
  }

  private readCurrentScale(transform: string): number {
    if (transform === 'none') return 1;

    const match = /^matrix\(\s*([-+.\deE]+)/.exec(transform);
    const scale = match?.[1];

    return scale === undefined ? 1 : Number(scale);
  }

  private readDuration(): number {
    const view = this.document.defaultView;

    if (!view) return 250;

    const value = view.getComputedStyle(this.document.documentElement).getPropertyValue('--animation-duration').trim();

    const match = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(value);
    const durationValue = match?.[1];
    const unit = match?.[2];

    if (durationValue === undefined || unit === undefined) return 250;

    const duration = Number(durationValue);

    return unit === 's' ? duration * 1000 : duration;
  }
}
