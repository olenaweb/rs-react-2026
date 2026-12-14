import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../types/types';
import HistoryPanel from './historyPanel';

const createLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'kyiv-1',
  name: 'Kyiv',
  latitude: 50.45,
  longitude: 30.523,
  units: 'metric',
  status: 'success',
  weather: {
    temp: 12.5,
    code: 2,
    fetchedAt: 123,
  },
  ...overrides,
});

describe('HistoryPanel', () => {
  it('shows empty state when there are no saved locations', () => {
    render(<HistoryPanel items={[]} />);

    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('renders weather description for success location', () => {
    render(<HistoryPanel items={[createLocation()]} />);

    expect(screen.getByText(/Kyiv/iu)).toBeInTheDocument();
    expect(screen.getByText(/12.5/iu)).toBeInTheDocument();
    expect(screen.getByText(/code 2/iu)).toBeInTheDocument();
  });

  it('renders error and no-data descriptions', () => {
    const withError = createLocation({
      id: 'kyiv-2',
      status: 'error',
      error: 'Quota exceeded',
    });

    const withoutWeather = createLocation({
      id: 'kyiv-3',
      weather: undefined,
    });

    render(<HistoryPanel items={[withError, withoutWeather]} />);

    expect(screen.getByText(/quota exceeded/iu)).toBeInTheDocument();
    expect(screen.getByText(/no weather data/iu)).toBeInTheDocument();
  });

  it('calls refetch and remove callbacks', async () => {
    const user = userEvent.setup();
    const item = createLocation();
    const onRefetch = vi.fn();
    const onRemove = vi.fn();

    render(
      <HistoryPanel items={[item]} onRefetch={onRefetch} onRemove={onRemove} />
    );

    await user.click(screen.getByRole('button', { name: /refresh/iu }));
    await user.click(screen.getByRole('button', { name: /remove/iu }));

    expect(onRefetch).toHaveBeenCalledTimes(1);
    expect(onRefetch).toHaveBeenCalledWith(item);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith(item.id);
  });

  it('disables actions while loading', () => {
    render(<HistoryPanel items={[createLocation()]} isLoading />);

    expect(screen.getByRole('button', { name: /refresh/iu })).toBeDisabled();
    expect(screen.getByRole('button', { name: /remove/iu })).toBeDisabled();
  });
});

