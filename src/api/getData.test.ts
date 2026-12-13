import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getCoordinates,
  getCurrentWeather,
  refreshSavedLocation,
  searchAndBuildLocation,
  upsertSavedLocation,
} from './getData';
import type { SavedLocation } from '../types/types';

const createJsonResponse = (
  payload: unknown,
  init: ResponseInit = {}
): Response => {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    ...init,
  });
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getCoordinates', () => {
  it('getCoordinates returns first geocoding result', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        results: [
          {
            name: 'Kyiv',
            country: 'Ukraine',
            latitude: 50.45,
            longitude: 30.523,
            timezone: 'Europe/Kyiv',
          },
        ],
      })
    );

    const result = await getCoordinates('Kyiv');

    expect(result).toEqual({
      name: 'Kyiv',
      country: 'Ukraine',
      latitude: 50.45,
      longitude: 30.523,
      timezone: 'Europe/Kyiv',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('getCurrentWeather', () => {
  it('getCurrentWeather maps forecast payload and rounds temperature', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        current: {
          temperature_2m: 12.34,
          weather_code: 3,
        },
      })
    );

    const result = await getCurrentWeather(50.45, 30.523, 'imperial');

    expect(result.temp).toBe(12.3);
    expect(result.code).toBe(3);
    expect(typeof result.fetchedAt).toBe('number');

    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain('temperature_unit=fahrenheit');
  });
});

describe('searchAndBuildLocation', () => {
  it('searchAndBuildLocation returns success location for valid payloads', async () => {
    fetchMock
      .mockResolvedValueOnce(
        createJsonResponse({
          results: [
            {
              name: 'Berlin',
              country: 'Germany',
              latitude: 52.52,
              longitude: 13.41,
            },
          ],
        })
      )
      .mockResolvedValueOnce(
        createJsonResponse({
          current: {
            temperature_2m: 9.91,
            weather_code: 0,
          },
        })
      );

    const result = await searchAndBuildLocation('Berlin', 'metric');

    expect(result.status).toBe('success');
    expect(result.name).toBe('Berlin');
    expect(result.latitude).toBe(52.52);
    expect(result.longitude).toBe(13.41);
    expect(result.units).toBe('metric');
    expect(result.weather?.temp).toBe(9.9);
    expect(result.id).toBe('berlin-52.5200-13.4100-metric');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('searchAndBuildLocation returns error state when city is not found', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ results: [] }));

    const result = await searchAndBuildLocation('Unknown city', 'metric');

    expect(result.status).toBe('error');
    expect(result.error).toBe('City not found');
  });
});

describe('upsertSavedLocation', () => {
  it('upsertSavedLocation appends new item and replaces existing one', () => {
    const first: SavedLocation = {
      id: 'kyiv-1',
      name: 'Kyiv',
      latitude: 50.45,
      longitude: 30.523,
      units: 'metric',
      status: 'success',
      weather: {
        temp: 11.2,
        code: 2,
        fetchedAt: 1,
      },
    };

    const second: SavedLocation = {
      ...first,
      weather: {
        temp: 15,
        code: 1,
        fetchedAt: 2,
      },
    };

    const added = upsertSavedLocation([], first);
    expect(added).toEqual([first]);

    const replaced = upsertSavedLocation(added, second);
    expect(replaced).toEqual([second]);
  });
});

describe('refreshSavedLocation', () => {
  it('updates weather by saved coordinates', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        current: {
          temperature_2m: 21.76,
          weather_code: 1,
        },
      })
    );

    const savedLocation: SavedLocation = {
      id: 'berlin-52.5200-13.4100-metric',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
      status: 'success',
      weather: {
        temp: 10,
        code: 3,
        fetchedAt: 1,
      },
    };

    const result = await refreshSavedLocation(savedLocation);

    expect(result.id).toBe(savedLocation.id);
    expect(result.name).toBe(savedLocation.name);
    expect(result.status).toBe('success');
    expect(result.weather?.temp).toBe(21.8);
    expect(result.weather?.code).toBe(1);
  });

  it('returns error status when refresh request fails', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse(
        {
          error: true,
          reason: 'Quota exceeded',
        },
        { status: 400 }
      )
    );

    const savedLocation: SavedLocation = {
      id: 'kyiv-50.4500-30.5230-metric',
      name: 'Kyiv',
      latitude: 50.45,
      longitude: 30.523,
      units: 'metric',
      status: 'success',
      weather: {
        temp: 11,
        code: 2,
        fetchedAt: 1,
      },
    };

    const result = await refreshSavedLocation(savedLocation);

    expect(result.status).toBe('error');
    expect(result.error).toContain('Weather request failed');
  });
});