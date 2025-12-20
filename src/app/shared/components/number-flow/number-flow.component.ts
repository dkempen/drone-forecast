import { isPlatformServer } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, input, output, PLATFORM_ID } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import NumberFlowLite, { Format, formatToData, renderInnerHTML, type Data, type Value } from 'number-flow';
import { continuous } from 'number-flow/plugins';
import { throttleTime } from 'rxjs';

@Component({
  selector: 'app-number-flow',
  imports: [],
  templateUrl: './number-flow.component.html',
  styleUrl: './number-flow.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class NumberFlowComponent {
  public readonly locales = input<string | string[]>();
  public readonly format = input<Format>();
  public readonly value = input.required<Value>();
  public readonly throttleTime = input<number>(250);
  protected readonly throttledValue = toSignal(
    toObservable(this.value).pipe(throttleTime(this.throttleTime(), undefined, { trailing: true })),
    { initialValue: 0 }
  );
  public readonly prefix = input<string>();
  public readonly suffix = input<string>();
  public readonly willChange = input<boolean>(false);
  public readonly transformTiming = input(NumberFlowLite.defaultProps.transformTiming);
  public readonly spinTiming = input(NumberFlowLite.defaultProps.spinTiming);
  public readonly opacityTiming = input(NumberFlowLite.defaultProps.opacityTiming);
  public readonly animated = input(NumberFlowLite.defaultProps.animated);
  public readonly respectMotionPreference = input(NumberFlowLite.defaultProps.respectMotionPreference);
  public readonly trend = input(NumberFlowLite.defaultProps.trend);
  public readonly digits = input(NumberFlowLite.defaultProps.digits);
  public readonly plugins = input([continuous]);

  public readonly animationsStart = output();
  public readonly animationsFinish = output();

  protected readonly formatter = computed(() => new Intl.NumberFormat(this.locales(), this.format()));
  protected readonly data = computed<Data>(() =>
    formatToData(this.throttledValue(), this.formatter(), this.prefix(), this.suffix())
  );
  protected readonly innerHtml = computed(() =>
    renderInnerHTML(this.throttledValue(), {
      locales: this.locales(),
      format: this.format(),
      numberPrefix: this.prefix(),
      numberSuffix: this.suffix(),
    })
  );
  protected readonly isBrowser = isPlatformServer(inject(PLATFORM_ID));
}
