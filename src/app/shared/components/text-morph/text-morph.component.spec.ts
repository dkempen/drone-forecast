import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { setInput } from '../../util/test/test.util';
import { TextMorphComponent } from './text-morph.component';

type MockMorphOptions = {
  element: HTMLElement;
  duration: number;
  locale?: Intl.LocalesArgument;
  disabled: boolean;
  respectReducedMotion: boolean;
  plugins?: readonly {
    name: string;
    runs?: unknown;
  }[];
};

type MockMorphInstance = {
  options: MockMorphOptions;
  updates: string[];
  destroyed: boolean;
};

const { instances } = vi.hoisted(() => ({
  instances: [] as MockMorphInstance[],
}));

vi.mock('torph', () => ({
  TextMorph: class {
    private readonly instance: MockMorphInstance;

    constructor(options: MockMorphOptions) {
      this.instance = {
        options,
        updates: [],
        destroyed: false,
      };

      instances.push(this.instance);
    }

    public update(value: string | number): void {
      this.instance.updates.push(String(value));
      this.instance.options.element.textContent = String(value);
    }

    public destroy(): void {
      this.instance.destroyed = true;
    }
  },
}));

vi.mock('torph/plugins/odometer', () => ({
  odometer: vi.fn(() => ({
    name: 'odometer',
    runs: undefined,
  })),
}));

describe('TextMorphComponent', () => {
  beforeEach(async () => {
    instances.length = 0;

    await TestBed.configureTestingModule({
      imports: [TextMorphComponent],
    }).compileComponents();
  });

  async function createFixture(
    value: string | number,
    options: { pad?: number; suffix?: string } = {},
  ): Promise<ComponentFixture<TextMorphComponent>> {
    const fixture = TestBed.createComponent(TextMorphComponent);

    setInput(fixture, 'value', value);

    if (options.pad !== undefined) {
      setInput(fixture, 'pad', options.pad);
    }

    if (options.suffix !== undefined) {
      setInput(fixture, 'suffix', options.suffix);
    }

    fixture.detectChanges();
    await fixture.whenStable();

    return fixture;
  }

  it('should display the initial value without recreating the morph', async () => {
    const fixture = await createFixture('Mostly Clear');
    const instance = instances[0];

    expect(instance).toBeDefined();
    expect(instance?.updates).toEqual(['Mostly Clear']);
    expect(fixture.nativeElement.textContent).toBe('Mostly Clear');
    expect(instance?.options.respectReducedMotion).toBe(true);

    fixture.destroy();

    expect(instance?.destroyed).toBe(true);
  });

  it('should configure the automatic odometer plugin without group animations', async () => {
    const fixture = await createFixture(123);

    const plugin = instances[0]?.options.plugins?.[0];

    expect(plugin?.name).toBe('odometer');
    expect(plugin?.runs).toBeUndefined();

    fixture.destroy();
  });

  it('should update the existing morph instance when the value changes', async () => {
    const fixture = await createFixture('Mostly Clear');

    setInput(fixture, 'value', 'Partly Cloudy');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(instances).toHaveLength(1);
    expect(instances[0]?.destroyed).toBe(false);
    expect(instances[0]?.updates).toEqual(['Mostly Clear', 'Partly Cloudy']);

    fixture.destroy();
  });

  it('should format numeric values with padding and suffix', async () => {
    const fixture = await createFixture(7, { pad: 2, suffix: '°' });

    expect(instances[0]?.updates).toEqual(['07']);
    expect(fixture.nativeElement.textContent).toBe('07°');

    fixture.destroy();
  });
});
