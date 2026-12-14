import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../types/types';
import WeatherPanel from './weatherPanel';

const createLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'berlin-1',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'success',
  weather: {
    temp: 18.2,
    code: 3,
    fetchedAt: 1700000000000,
  },
  ...overrides,
});

describe('WeatherPanel', () => {
  it('shows loading state', () => {
    render(<WeatherPanel location={null} isLoading />);

    expect(screen.getByText(/loading latest weather data/iu)).toBeInTheDocument();
  });

  it('shows empty state when weather is unavailable', () => {
    render(<WeatherPanel location={null} />);

    expect(screen.getByText(/no weather data yet/iu)).toBeInTheDocument();
  });

  it('renders weather details and calls save callback', async () => {
    const user = userEvent.setup();
    const location = createLocation();
    const onSave = vi.fn();

    render(<WeatherPanel location={location} onSave={onSave} />);

    expect(screen.getByText(/city:/iu)).toBeInTheDocument();
    expect(screen.getByText(/berlin/iu)).toBeInTheDocument();
    expect(screen.getByText(/code:/iu)).toBeInTheDocument();
    expect(screen.getByText(/overcast/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save to history/iu }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(location);
  });

  it('shows saved state for save button', () => {
    render(<WeatherPanel location={createLocation()} isSaved />);

    expect(screen.getByRole('button', { name: /^saved$/iu })).toBeDisabled();
  });

  it('shows fallback label for unknown weather code', () => {
    render(
      <WeatherPanel location={createLocation({ weather: { temp: 9, code: 99, fetchedAt: 1 } })} />
    );

    expect(screen.getByText(/unknown weather code/iu)).toBeInTheDocument();
  });
});

