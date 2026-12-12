import { useEffect, useState } from 'react';
import type { SavedLocation } from '../types/types';

const parseSavedLocations = (
  raw: string | null,
  fallback: SavedLocation[]
): SavedLocation[] => {
  if (!raw) {
    return fallback;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLocation[]) : fallback;
  } catch {
    return fallback;
  }
};

const useLocalStorage = (key: string, initialValue: SavedLocation[] = []) => {
  const [locations, setLocations] = useState<SavedLocation[]>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    return parseSavedLocations(window.localStorage.getItem(key), initialValue);
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(locations));
  }, [key, locations]);

  return [locations, setLocations] as const;
};

export default useLocalStorage;
