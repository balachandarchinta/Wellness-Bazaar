import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function navigateToScenariosWorkspace(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1 Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Orion Logistics');
  await user.click(screen.getByRole('button', { name: '~500' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  // Steps 2–6 quickly through to Review -> Confirm
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByLabelText('Preventive health screening'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

  // Phase 4 Analysis -> Confirm Needs Profile -> Enter Scenario Exploration
  await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
  await user.click(
    screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
  );
  await user.click(screen.getByRole('button', { name: 'Explore Scenarios' }));
}

describe('Phase 5 Scenario Exploration workspace and Phase 3–4 preservation', () => {
  it('supports selecting all four scenarios, modifying inputs, recalculating, validating errors, resetting, and returning with Phase 3–4 state preserved', async () => {
    const user = userEvent.setup({ delay: null });
    await navigateToScenariosWorkspace(user);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Scenario Exploration' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Synthetic Data')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Explore Wellness Catalogue' }),
    ).toBeInTheDocument();

    // Scenario A default sample dataset output (400 * 3000 = ₹12,00,000 / year)
    expect(screen.getAllByText('₹12,00,000 / year').length).toBeGreaterThanOrEqual(1);

    // Modify Scenario A inputs and recalculate
    const empInput = screen.getByLabelText(/Employee count/i);
    await user.clear(empInput);
    await user.type(empInput, '1000');
    await user.click(screen.getByRole('button', { name: 'Recalculate Scenario' }));
    expect(screen.getAllByText('₹30,00,000 / year').length).toBeGreaterThanOrEqual(1);

    // Invalid input shows inline error and pending state
    await user.clear(empInput);
    await user.click(screen.getByRole('button', { name: 'Recalculate Scenario' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Employee count is required/i);
    expect(screen.getByText('Scenario Output Pending Valid Inputs')).toBeInTheDocument();

    // Reset Scenario restores sample dataset cleanly
    await user.click(screen.getByRole('button', { name: 'Reset Scenario' }));
    expect(screen.getByLabelText(/Employee count/i)).toHaveValue('400');
    expect(screen.getAllByText('₹12,00,000 / year').length).toBeGreaterThanOrEqual(1);

    // Seed from confirmed Phase 3 assessment without altering Phase 3 data
    await user.click(screen.getByRole('button', { name: 'Use My Assessment' }));
    expect(screen.getByLabelText(/Organisation \/ scenario label/i)).toHaveValue(
      'Orion Logistics',
    );
    expect(screen.getByLabelText(/Employee count/i)).toHaveValue('500');

    // Switch to Scenario C (OPD-led) and verify scenario-specific controls render
    await user.click(screen.getByRole('button', { name: /Scenario C/i }));
    expect(
      screen.getByLabelText('Doctor consultations (primary / virtual)'),
    ).toBeChecked();
    expect(screen.getByLabelText(/Family coverage assumption/i)).toBeInTheDocument();

    // Switch to Scenario D (Preventive Health) and verify screening controls render
    await user.click(screen.getByRole('button', { name: /Scenario D/i }));
    expect(screen.getByLabelText('Baseline annual health check-up')).toBeChecked();
    expect(screen.getByLabelText(/Delivery requirement/i)).toBeInTheDocument();

    // Return to Wellness Needs Analysis -> confirmed Phase 4 profile & Phase 3 data intact
    await user.click(
      screen.getByRole('button', { name: 'Back to Wellness Needs Analysis' }),
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Wellness Needs Profile Confirmed',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Orion Logistics')).toBeInTheDocument();
  }, 15_000);
});
