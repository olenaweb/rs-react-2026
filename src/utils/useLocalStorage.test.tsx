import { renderHook, waitFor } from '@testing-library/react';
import { act } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types/types';
import useLocalStorage from './useLocalStorage';

const createLocation = (id: string): SavedLocation => ({
  id,
  name: `City ${id}`,
  latitude: 1,
  longitude: 2,
  units: 'metric',
  status: 'success',
  weather: {
    temp: 10,
    code: 1,
    fetchedAt: 123,
  },
});

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('uses initial value when localStorage key is missing', async () => {
    const initialValue = [createLocation('a')];

    const { result } = renderHook(() => useLocalStorage('saved', initialValue));

    expect(result.current[0]).toEqual(initialValue);
    await waitFor(() => {
      expect(window.localStorage.getItem('saved')).toBe(
        JSON.stringify(initialValue)
      );
    });
  });

  it('reads and parses existing value from localStorage', () => {
    const persisted = [createLocation('b')];
    window.localStorage.setItem('saved', JSON.stringify(persisted));

    const { result } = renderHook(() => useLocalStorage('saved', []));

    expect(result.current[0]).toEqual(persisted);
  });

  it('falls back to initial value on invalid JSON', () => {
    const fallback = [createLocation('c')];
    window.localStorage.setItem('saved', '{bad-json');

    const { result } = renderHook(() => useLocalStorage('saved', fallback));

    expect(result.current[0]).toEqual(fallback);
  });

  it('writes updates back to localStorage', async () => {
    const { result } = renderHook(() => useLocalStorage('saved', []));
    const nextLocations = [createLocation('d')];

    act(() => {
      result.current[1](nextLocations);
    });

    await waitFor(() => {
      expect(window.localStorage.getItem('saved')).toBe(
        JSON.stringify(nextLocations)
      );
    });
  });
});
