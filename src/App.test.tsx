import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import {
  refreshSavedLocation,
  searchAndBuildLocation,
  upsertSavedLocation,
} from './api/getData';
import type { SavedLocation } from './types/types';

vi.mock('./api/getData', () => ({
  searchAndBuildLocation: vi.fn(),
  refreshSavedLocation: vi.fn(),
  upsertSavedLocation: vi.fn((items: SavedLocation[], nextLocation: SavedLocation) => {
    const index = items.findIndex((item) => item.id === nextLocation.id);
    if (index === -1) {
      return [...items, nextLocation];
    }

    const copy = [...items];
    copy[index] = nextLocation;
    return copy;
  }),
}));

const mockedSearchAndBuildLocation = vi.mocked(searchAndBuildLocation);
const mockedRefreshSavedLocation = vi.mocked(refreshSavedLocation);
const mockedUpsertSavedLocation = vi.mocked(upsertSavedLocation);

const createLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'kyiv-50.4500-30.5230-metric',
  name: 'Kyiv',
  latitude: 50.45,
  longitude: 30.523,
  units: 'metric',
  status: 'success',
  weather: {
    temp: 11.2,
    code: 2,
    fetchedAt: 123,
  },
  ...overrides,
});

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it('renders heading and initial empty states', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /weather dashboard/iu })
    ).toBeInTheDocument();
    expect(screen.getByText(/no weather data yet/iu)).toBeInTheDocument();
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('searches weather, saves location, and removes it from history', async () => {
    const user = userEvent.setup();
    const result = createLocation();
    mockedSearchAndBuildLocation.mockResolvedValueOnce(result);

    render(<App />);

    await user.type(screen.getByLabelText(/city name/iu), 'Kyiv');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    await waitFor(() => {
      expect(mockedSearchAndBuildLocation).toHaveBeenCalledTimes(1);
    });

    expect(screen.getByText(/city:/iu)).toBeInTheDocument();
    expect(screen.getAllByText(/kyiv/iu).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /save to history/iu }));

    expect(mockedUpsertSavedLocation).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /^saved$/iu })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('shows search error message when API returns error state', async () => {
    const user = userEvent.setup();
    mockedSearchAndBuildLocation.mockResolvedValueOnce(
      createLocation({
        status: 'error',
        error: 'City not found',
        weather: undefined,
      })
    );

    render(<App />);

    await user.type(screen.getByLabelText(/city name/iu), 'Unknown City');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('status')).toHaveTextContent('City not found');
  });

  it('refetches saved location and updates history row', async () => {
    const user = userEvent.setup();
    const initial = createLocation({ weather: { temp: 10, code: 3, fetchedAt: 1 } });
    const refreshed = createLocation({ weather: { temp: 22.2, code: 1, fetchedAt: 2 } });

    window.localStorage.setItem('olenaSavedLocations', JSON.stringify([initial]));
    mockedRefreshSavedLocation.mockResolvedValueOnce(refreshed);

    render(<App />);

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    await waitFor(() => {
      expect(mockedRefreshSavedLocation).toHaveBeenCalledTimes(1);
    });

    expect(screen.getAllByText(/22.2/iu).length).toBeGreaterThan(0);
  });

  it('shows error message when refetch returns error state', async () => {
    const user = userEvent.setup();
    const initial = createLocation({ weather: { temp: 10, code: 3, fetchedAt: 1 } });

    window.localStorage.setItem('olenaSavedLocations', JSON.stringify([initial]));
    mockedRefreshSavedLocation.mockResolvedValueOnce(
      createLocation({
        status: 'error',
        error: 'Unable to refresh weather data.',
      })
    );

    render(<App />);

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Unable to refresh weather data.'
    );
  });
});

