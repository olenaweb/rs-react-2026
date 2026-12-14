import { useEffect, useState } from 'react';
import './index.css';
import {
  refreshSavedLocation,
  searchAndBuildLocation,
  upsertSavedLocation,
} from './api/getData';
import HistoryPanel from './components/historyPanel/historyPanel';
import Loader from './components/loader/loader';
import SearchPanel from './components/searchPanel/searchPanel';
import WeatherPanel from './components/weatherPanel/weatherPanel';
import type { SavedLocation, Units } from './types/types';
import useLocalStorage from './utils/useLocalStorage';

interface SearchQuery {
  city: string;
  units: Units;
}

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [refetchTarget, setRefetchTarget] = useState<SavedLocation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastResult, setLastResult] = useState<SavedLocation | null>(null);
  const [savedLocations, setSavedLocations] = useLocalStorage('olenaSavedLocations', []);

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

        setErrorMessage('');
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
  }, [query]);

  useEffect(() => {
    if (!refetchTarget) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    refreshSavedLocation(refetchTarget, controller.signal)
      .then((locationResult) => {
        if (!active) {
          return;
        }

        console.log('History refetch result:', locationResult);
        setLastResult(locationResult);
        setSavedLocations((previousLocations) =>
          upsertSavedLocation(previousLocations, locationResult)
        );

        if (locationResult.status === 'error') {
          setErrorMessage(locationResult.error ?? 'Unable to refresh weather data.');
          return;
        }

        setErrorMessage('');
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
          setRefetchTarget(null);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [refetchTarget, setSavedLocations]);

  const isCurrentSaved =
    lastResult?.status === 'success' &&
    savedLocations.some((item) => item.id === lastResult.id);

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
      <WeatherPanel
        location={lastResult}
        isLoading={isLoading}
        isSaved={Boolean(isCurrentSaved)}
        onSave={(location) => {
          if (location.status !== 'success') {
            return;
          }

          setSavedLocations((previousLocations) =>
            upsertSavedLocation(previousLocations, location)
          );
        }}
      />
      <HistoryPanel
        items={savedLocations}
        isLoading={isLoading}
        onRemove={(id) => {
          setSavedLocations((previousLocations) =>
            previousLocations.filter((item) => item.id !== id)
          );
        }}
        onRefetch={(location) => {
          setErrorMessage('');
          setIsLoading(true);
          setRefetchTarget(location);
        }}
      />
    </main>
  );
}
