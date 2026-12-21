import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';

import { LocaleService } from '../../../core/services/i10n/i10n.service';
import { setInput } from '../../util/test/test.util';
import { TextMorphComponent } from '../text-morph/text-morph.component';
import { TimeFlowComponent } from './time-flow.component';

vi.mock('torph', () => ({
  TextMorph: class {
    public update(): void {}

    public destroy(): void {}
  },
}));

vi.mock('torph/plugins/odometer', () => ({
  odometer: () => ({
    name: 'odometer',
  }),
}));

describe('TimeFlowComponent', () => {
  let fixture: ComponentFixture<TimeFlowComponent>;
  let localeService: LocaleService;

  const value = new Date(2026, 5, 15, 13, 5, 9);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeFlowComponent],
    }).compileComponents();

    localeService = TestBed.inject(LocaleService);
    fixture = TestBed.createComponent(TimeFlowComponent);

    setInput(fixture, 'value', value);
    fixture.detectChanges();
  });

  const getMorphValues = (): (string | number)[] =>
    fixture.debugElement
      .queryAll(By.directive(TextMorphComponent))
      .map((element) => (element.componentInstance as TextMorphComponent).value());

  const getSeparatorCount = (): number => fixture.nativeElement.querySelectorAll(':scope > span').length;

  const getExpectedParts = (date: Date): number[] => {
    const parts = new Intl.DateTimeFormat(localeService.locale(), {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(date);

    return ['hour', 'minute', 'second'].map((type) => Number(parts.find((part) => part.type === type)?.value));
  };

  it('renders hours and minutes without seconds by default', () => {
    const expected = getExpectedParts(value);

    expect(getMorphValues()).toEqual(expected.slice(0, 2));
    expect(getSeparatorCount()).toBe(1);
  });

  it('renders seconds when enabled', () => {
    setInput(fixture, 'showSeconds', true);
    fixture.detectChanges();

    expect(getMorphValues()).toEqual(getExpectedParts(value));
    expect(getSeparatorCount()).toBe(2);
  });

  it('updates the displayed time when the input changes', () => {
    const nextValue = new Date(2026, 5, 15, 18, 42, 30);

    setInput(fixture, 'showSeconds', true);
    setInput(fixture, 'value', nextValue);
    fixture.detectChanges();

    expect(getMorphValues()).toEqual(getExpectedParts(nextValue));
  });
});
