import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SearchPanel from './searchPanel';

describe('SearchPanel', () => {
  it('submits trimmed city with selected units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchPanel onSearch={onSearch} />);

    await user.type(screen.getByLabelText(/city name/iu), '  Kyiv  ');
    await user.selectOptions(screen.getByLabelText(/units/iu), 'imperial');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('Kyiv', 'imperial');
  });

  it('keeps submit disabled for blank city', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchPanel onSearch={onSearch} />);

    const button = screen.getByRole('button', { name: /search/iu });
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText(/city name/iu), '   ');
    expect(button).toBeDisabled();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('disables controls while loading', () => {
    render(<SearchPanel isLoading />);

    expect(screen.getByLabelText(/city name/iu)).toBeDisabled();
    expect(screen.getByLabelText(/units/iu)).toBeDisabled();
    expect(screen.getByRole('button', { name: /search/iu })).toBeDisabled();
  });

  it('renders error test button action', () => {
    render(<SearchPanel />);

    expect(
      screen.getByRole('button', { name: /test error boundary/iu })
    ).toBeInTheDocument();
  });
});

