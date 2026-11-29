import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { getErrorMessage } from '../utils/errorHandling';

function FailingChild({ shouldThrow }: { readonly shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Simulated render failure');
  }
  return <p>Recovered content</p>;
}

describe('error handling foundation', () => {
  it('normalizes Error instances, strings, and unknown thrown values', () => {
    expect(getErrorMessage(new Error('Invalid input'))).toBe('Invalid input');
    expect(getErrorMessage('  Network timeout  ')).toBe('Network timeout');
    expect(getErrorMessage({ unexpected: true }, 'Fallback message')).toBe(
      'Fallback message',
    );
  });

  it('catches render errors in ErrorBoundary and supports keyboard-accessible recovery', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {
      // Suppress expected React error boundary log noise during test
    });
    const user = userEvent.setup();
    let shouldThrow = true;

    const { rerender } = render(
      <ErrorBoundary>
        <FailingChild shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Simulated render failure')).toBeInTheDocument();

    shouldThrow = false;
    rerender(
      <ErrorBoundary>
        <FailingChild shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Recovered content')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
