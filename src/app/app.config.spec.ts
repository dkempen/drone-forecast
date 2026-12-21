import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('application configuration', () => {
  it('configures the application providers', () => {
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });

  it('defines the root and fallback routes', () => {
    expect(routes).toEqual([
      expect.objectContaining({ path: '' }),
      expect.objectContaining({ path: '**', redirectTo: '' }),
    ]);
  });
});
