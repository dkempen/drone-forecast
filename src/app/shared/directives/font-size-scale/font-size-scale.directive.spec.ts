import { ElementRef, signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../features/settings/services/settings/settings.service';
import { FontSizeScaleDirective } from './font-size-scale.directive';

describe('FontSizeScaleDirective', () => {
  let parent: HTMLDivElement;
  let element: HTMLSpanElement;
  let directive: FontSizeScaleDirective;
  let animations: WritableSignal<boolean>;
  let animate: ReturnType<typeof vi.fn>;
  let animation: Animation;
  let originalMatchMedia: PropertyDescriptor | undefined;

  beforeEach(() => {
    parent = document.createElement('div');
    element = document.createElement('span');

    element.style.fontSize = '16px';
    parent.append(element);
    document.body.append(parent);

    originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });

    document.documentElement.style.setProperty('--animation-duration', '200ms');

    animation = {
      cancel: vi.fn(),
      onfinish: null,
    } as unknown as Animation;

    animate = vi.fn(() => animation);

    Object.defineProperty(element, 'animate', {
      configurable: true,
      value: animate,
    });

    animations = signal(true);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: ElementRef,
          useValue: new ElementRef(element),
        },
        {
          provide: SettingsService,
          useValue: {
            select: () => animations.asReadonly(),
          },
        },
      ],
    });

    directive = TestBed.runInInjectionContext(() => new FontSizeScaleDirective());
    directive.ngAfterViewInit();
  });

  afterEach(() => {
    directive.ngOnDestroy();
    parent.remove();
    document.documentElement.style.removeProperty('--animation-duration');

    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    } else {
      delete (window as unknown as { matchMedia?: typeof window.matchMedia }).matchMedia;
    }
  });

  const triggerSizeChange = async (fontSize: string): Promise<void> => {
    element.style.fontSize = fontSize;
    parent.classList.toggle('size-changed');

    await new Promise((resolve) => setTimeout(resolve, 0));
  };

  it('animates when the font size changes', async () => {
    await triggerSizeChange('20px');

    expect(animate).toHaveBeenCalledOnce();
    expect(animate).toHaveBeenCalledWith(
      [{ transform: 'scale(0.8)' }, { transform: 'scale(1)' }],
      expect.objectContaining({
        duration: 200,
      }),
    );
  });

  it('uses the current scale when animating a resized element', async () => {
    element.style.transform = 'matrix(0.5, 0, 0, 0.5, 0, 0)';

    await triggerSizeChange('20px');

    expect(animate).toHaveBeenCalledWith(
      [{ transform: 'scale(0.4)' }, { transform: 'scale(1)' }],
      expect.objectContaining({
        duration: 200,
      }),
    );
  });

  it('uses the default scale for an unrecognised transform', async () => {
    element.style.transform = 'translate(10px, 10px)';

    await triggerSizeChange('20px');

    expect(animate).toHaveBeenCalledWith(
      [{ transform: 'scale(0.8)' }, { transform: 'scale(1)' }],
      expect.objectContaining({
        duration: 200,
      }),
    );
  });

  it.each([
    { value: '1.5s', expected: 1500 },
    { value: '300ms', expected: 300 },
    { value: 'invalid', expected: 250 },
  ])('uses the configured animation duration $value', async ({ value, expected }) => {
    document.documentElement.style.setProperty('--animation-duration', value);

    await triggerSizeChange('20px');

    expect(animate).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({
        duration: expected,
      }),
    );
  });

  it('does not animate when animations are disabled', async () => {
    animations.set(false);

    await triggerSizeChange('20px');

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not animate when reduced motion is preferred', async () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: true,
    } as MediaQueryList);

    await triggerSizeChange('20px');

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not animate when the font size has not changed', async () => {
    await triggerSizeChange('16px');

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not cancel a completed animation when a later size change starts', async () => {
    await triggerSizeChange('20px');

    expect(animate).toHaveBeenCalledOnce();

    const onfinish = animation.onfinish as (() => void) | null;

    expect(onfinish).toBeTypeOf('function');

    onfinish?.();

    await triggerSizeChange('24px');

    expect(animate).toHaveBeenCalledTimes(2);
    expect(animation.cancel).not.toHaveBeenCalled();
  });

  it('cancels an active animation when destroyed', async () => {
    await triggerSizeChange('20px');

    expect(animate).toHaveBeenCalledOnce();

    directive.ngOnDestroy();

    expect(animation.cancel).toHaveBeenCalledOnce();
  });
});
