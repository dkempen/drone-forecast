import { provideI10n } from './i10n.provider';

describe('provideI10n', () => {
  it('provides Transloco locale configuration', () => {
    expect(provideI10n()).not.toHaveLength(0);
  });
});
