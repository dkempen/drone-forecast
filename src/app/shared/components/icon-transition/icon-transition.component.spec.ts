import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../features/settings/services/settings/settings.service';
import { setInput } from '../../util/test/test.util';
import { IconTransitionComponent } from './icon-transition.component';

describe('IconTransitionComponent', () => {
  let fixture: ComponentFixture<IconTransitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconTransitionComponent],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            select: () => signal(true),
          },
        },
      ],
    }).compileComponents();
  });

  it('should render the initial icon', () => {
    fixture = TestBed.createComponent(IconTransitionComponent);
    setInput(fixture, 'icon', 'bi-sun');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.bi-sun')).not.toBeNull();

    fixture.destroy();
  });

  it('should animate only when replacing one icon with another', async () => {
    vi.useFakeTimers();

    try {
      fixture = TestBed.createComponent(IconTransitionComponent);

      const component = fixture.componentInstance as unknown as {
        isTransitioning: () => boolean;
        onAnimationEnd: (event: AnimationEvent) => void;
      };

      setInput(fixture, 'icon', 'bi-sun');
      fixture.detectChanges();

      expect(component.isTransitioning()).toBe(false);

      setInput(fixture, 'icon', 'bi-cloud');
      fixture.detectChanges();

      expect(component.isTransitioning()).toBe(true);

      component.onAnimationEnd({ animationName: 'icon-fade-in' } as AnimationEvent);

      expect(component.isTransitioning()).toBe(false);

      setInput(fixture, 'icon', null);
      fixture.detectChanges();

      await vi.advanceTimersByTimeAsync(100);
      fixture.detectChanges();

      expect(component.isTransitioning()).toBe(false);

      setInput(fixture, 'icon', 'bi-cloud-rain');
      fixture.detectChanges();

      await vi.advanceTimersByTimeAsync(100);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.bi-cloud-rain')).not.toBeNull();
      expect(component.isTransitioning()).toBe(false);
    } finally {
      fixture?.destroy();
      vi.useRealTimers();
    }
  });

  it('should throttle rapid icon changes and render the latest value', async () => {
    vi.useFakeTimers();

    try {
      fixture = TestBed.createComponent(IconTransitionComponent);
      setInput(fixture, 'icon', 'bi-sun');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.bi-sun')).not.toBeNull();

      setInput(fixture, 'icon', 'bi-cloud');
      fixture.detectChanges();

      setInput(fixture, 'icon', 'bi-cloud-rain');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.bi-sun')).toBeNull();
      expect(fixture.nativeElement.querySelector('.bi-cloud')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.bi-cloud-rain')).toBeNull();

      await vi.advanceTimersByTimeAsync(100);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.bi-cloud-rain')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.bi-cloud')).toBeNull();
    } finally {
      fixture?.destroy();
      vi.useRealTimers();
    }
  });
});
