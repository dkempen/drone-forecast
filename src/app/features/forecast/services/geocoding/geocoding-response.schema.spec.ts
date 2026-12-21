import { describe, expect, it } from 'vitest';
import { geocodingResponseSchema } from './geocoding-response.schema';

describe('geocodingResponseSchema', () => {
  it('accepts a valid Open-Meteo geocoding response', () => {
    const response = {
      results: [
        {
          id: 2950159,
          name: 'Berlin',
          latitude: 52.52437,
          longitude: 13.41053,
          country: 'Germany',
          admin1: 'Land Berlin',
        },
      ],
    };

    expect(geocodingResponseSchema.parse(response)).toEqual(response);
  });

  it('accepts a response without results', () => {
    expect(geocodingResponseSchema.parse({})).toEqual({});
  });

  it('accepts optional location fields', () => {
    const response = {
      results: [
        {
          id: 1,
          name: 'Unknown location',
          latitude: 0,
          longitude: 0,
        },
      ],
    };

    expect(geocodingResponseSchema.parse(response)).toEqual({
      results: [
        {
          id: 1,
          name: 'Unknown location',
          latitude: 0,
          longitude: 0,
          country: '',
        },
      ],
    });
  });

  it('normalizes a null country to an empty string', () => {
    const response = {
      results: [
        {
          id: 1,
          name: 'Unknown location',
          latitude: 0,
          longitude: 0,
          country: null,
        },
      ],
    };

    expect(geocodingResponseSchema.parse(response).results?.[0].country).toBe('');
  });

  it.each([
    ['a non-integer ID', { id: 1.5, name: 'Place', latitude: 0, longitude: 0 }],
    ['an empty name', { id: 1, name: '', latitude: 0, longitude: 0 }],
    ['an invalid latitude', { id: 1, name: 'Place', latitude: 91, longitude: 0 }],
    ['an invalid longitude', { id: 1, name: 'Place', latitude: 0, longitude: 181 }],
    ['a non-numeric latitude', { id: 1, name: 'Place', latitude: '52.5', longitude: 0 }],
  ])('rejects %s', (_description, location) => {
    expect(geocodingResponseSchema.safeParse({ results: [location] }).success).toBe(false);
  });

  it('rejects a malformed results collection', () => {
    expect(geocodingResponseSchema.safeParse({ results: 'Berlin' }).success).toBe(false);
  });
});
