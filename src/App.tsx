import { useEffect, useState } from 'react';
import './index.css';
import { searchAndBuildLocation, upsertSavedLocation } from './api/getData';
import Loader from './components/loader/loader';
import SearchPanel from './components/searchPanel/searchPanel';
import type { SavedLocation, Units } from './types/types';
import useLocalStorage from './utils/useLocalStorage';

interface SearchQuery {
  city: string;
  units: Units;
}

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastResult, setLastResult] = useState<SavedLocation | null>(null);
  const [, setSavedLocations] = useLocalStorage('olenaSavedLocations', []);

  useEffect(() => {
    if (!query) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    searchAndBuildLocation(query.city, query.units, controller.signal)
      .then((locationResult) => {
        if (!active) {
          return;
        }

        console.log('Weather request result:', locationResult);
        setLastResult(locationResult);

        if (locationResult.status === 'error') {
          setErrorMessage(locationResult.error ?? 'Unable to load weather data.');
          return;
        }

        setSavedLocations((previousLocations) =>
          upsertSavedLocation(previousLocations, locationResult)
        );
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [query, setSavedLocations]);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <h3>
        Welcome to get started.
      </h3>
      <SearchPanel
        isLoading={isLoading}
        onSearch={(city, units) => {
          setErrorMessage('');
          setIsLoading(true);
          setQuery({ city, units });
        }}
      />
      {isLoading && <Loader />}
      {!isLoading && errorMessage && (
        <p className="error" role="status">{errorMessage}</p>
      )}
      {!isLoading && !errorMessage && lastResult?.status === 'success' && (
        <p>
          Last request: {lastResult.name}, {lastResult.weather?.temp}&deg;
          {lastResult.units === 'metric' ? 'C' : 'F'}.
        </p>
      )}
    </main>
  );
}
