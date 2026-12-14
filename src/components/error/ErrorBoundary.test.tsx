import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';
import ErrorTestButton from './ErrorTestButton';

describe('ErrorBoundary', () => {
  const consoleErrorSpy = vi
    .spyOn(console, 'error')
    .mockImplementation(() => {});

  afterEach(() => {
    consoleErrorSpy.mockClear();
  });

  it('renders children when no error is thrown', () => {
    render(
      <ErrorBoundary>
        <p>Child content</p>
      </ErrorBoundary>
    );

    expect(screen.getByText(/child content/iu)).toBeInTheDocument();
  });

  it('shows fallback when descendant throws', async () => {
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <ErrorTestButton />
      </ErrorBoundary>
    );

    await user.click(screen.getByRole('button', { name: /test error boundary/iu }));

    expect(
      await screen.findByRole('heading', { name: /something went wrong/iu })
    ).toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: /reload the page/iu })
    ).toBeInTheDocument();
  });
});

