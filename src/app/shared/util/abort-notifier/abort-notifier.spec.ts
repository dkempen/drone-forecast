import { vi } from 'vitest';

import { abortNotifier } from './abort-notifier';

describe('abortNotifier', () => {
  it('notifies immediately when an abort signal is already aborted', () => {
    const controller = new AbortController();
    controller.abort();

    const next = vi.fn();
    const complete = vi.fn();

    abortNotifier(controller.signal).subscribe({ next, complete });

    expect(next).toHaveBeenCalledOnce();
    expect(complete).toHaveBeenCalledOnce();
  });

  it('notifies and removes its listener when an abort signal fires', () => {
    const controller = new AbortController();
    const next = vi.fn();
    const complete = vi.fn();
    const removeEventListener = vi.spyOn(controller.signal, 'removeEventListener');

    const subscription = abortNotifier(controller.signal).subscribe({ next, complete });

    controller.abort();

    expect(next).toHaveBeenCalledOnce();
    expect(complete).toHaveBeenCalledOnce();

    subscription.unsubscribe();

    expect(removeEventListener).toHaveBeenCalledOnce();
  });
});
