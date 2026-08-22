import { ComponentRef, InputSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

export function setInput<TComponent, TKey extends keyof TComponent & string>(
  component: ComponentFixture<TComponent> | ComponentRef<TComponent>,
  name: TKey,
  value: TComponent[TKey] extends InputSignal<infer TValue> ? TValue : never,
): void {
  if (component instanceof ComponentFixture) {
    component.componentRef.setInput(name, value);
  } else {
    component.setInput(name, value);
  }
}
