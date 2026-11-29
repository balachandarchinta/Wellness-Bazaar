import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function enterAssessmentFromWelcome(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section to be present.');
  }
  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));
}

describe('Phase 3 Corporate Wellness Assessment and Phase 2 integration', () => {
  it('transitions from Phase 2 Curator to Assessment, validates required employee count, and renders accessible progress', async () => {
    const user = userEvent.setup();
    await enterAssessmentFromWelcome(user);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Corporate Wellness Assessment' }),
    ).toBeInTheDocument();

    const progressBar = screen.getByRole('progressbar', {
      name: 'Assessment completion progress',
    });
    expect(progressBar).toHaveAttribute('aria-valuenow', '1');
    expect(progressBar).toHaveAttribute('aria-valuemax', '7');

    // Attempt to continue without required employee count
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/approximate employee count/i);
    expect(screen.getByLabelText(/Employee count/i)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('completes the full assessment journey, supports back navigation, section editing from Review, and confirmation', async () => {
    const user = userEvent.setup({ delay: null });
    await enterAssessmentFromWelcome(user);

    // Step 1: Organisation
    await user.type(screen.getByLabelText(/Organisation name/i), 'Apex HealthWorks');
    await user.type(screen.getByLabelText(/Industry/i), 'Technology');
    await user.click(screen.getByRole('button', { name: '~500' }));
    await user.click(screen.getByLabelText('Multi-location organisation'));
    await user.type(screen.getByLabelText(/Number of locations/i), '3{Enter}');

    // Step 2: Workforce profile (reached cleanly via Enter submit)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Describe your workforce profile' }),
    ).toBeInTheDocument();
    await user.click(screen.getByLabelText(/Mixed workforce/i));
    await user.type(screen.getByLabelText(/General age mix/i), 'Mostly 25-40 years');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 3: Multi-select Wellness objectives
    await user.click(screen.getByLabelText('Preventive health screening'));
    await user.click(screen.getByLabelText('Mental wellbeing'));
    await user.click(screen.getByLabelText('OPD support'));
    await user.type(
      screen.getByLabelText(/Additional priorities/i),
      'Strong hybrid team participation',
    );

    // Verify Back navigation preserves captured state
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText(/Mixed workforce/i)).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByLabelText('Preventive health screening')).toBeChecked();
    expect(screen.getByLabelText('Mental wellbeing')).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 4: Existing wellness programmes
    await user.click(screen.getByLabelText('Basic wellness programme'));
    await user.click(screen.getByLabelText('Fitness programme'));
    await user.type(
      screen.getByLabelText(/Describe existing programme or challenges/i),
      'Low uptake outside headquarters',
    );
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 5: Budget (INR) & Programme duration
    await user.click(screen.getByLabelText(/Budget per employee per year/i));
    await user.type(
      screen.getByLabelText(/Approximate or minimum \(₹ \/ employee \/ year\)/i),
      '2500',
    );
    await user.type(screen.getByLabelText(/Upper range in INR/i), '5000');
    await user.click(screen.getByLabelText('12 months'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 6: Special requirements
    await user.type(
      screen.getByLabelText(/Special requirements/i),
      'Rollout planned for Q2 across three offices.',
    );
    await user.click(screen.getByRole('button', { name: 'Review Assessment' }));

    // Step 7: Review screen verifies all 7 sections
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Review and confirm your assessment',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Apex HealthWorks')).toBeInTheDocument();
    expect(screen.getByText('500')).toBeInTheDocument();
    expect(screen.getByText('Mixed workforce')).toBeInTheDocument();
    expect(screen.getByText('Preventive health screening')).toBeInTheDocument();
    expect(screen.getByText('Basic wellness programme')).toBeInTheDocument();
    expect(
      screen.getByText('₹2,500 – ₹5,000 per employee / year (INR)'),
    ).toBeInTheDocument();
    expect(screen.getByText('12 months')).toBeInTheDocument();
    expect(
      screen.getByText('Rollout planned for Q2 across three offices.'),
    ).toBeInTheDocument();

    // Edit Organisation section directly from Review without losing other sections
    await user.click(screen.getByRole('button', { name: 'Edit Organisation profile' }));
    const employeeInput = screen.getByLabelText(/Employee count/i);
    await user.clear(employeeInput);
    await user.type(employeeInput, '750');
    await user.click(screen.getByRole('button', { name: 'Save & Return to Review' }));

    expect(screen.getByText('750')).toBeInTheDocument();
    expect(screen.getByText('12 months')).toBeInTheDocument();

    // Confirm Assessment
    await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));
    expect(screen.getByText('Assessment Completed')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Corporate wellness assessment confirmed',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Analyse Wellness Needs' }),
    ).toBeInTheDocument();

    // Reopen for editing preserves confirmed data
    await user.click(screen.getByRole('button', { name: 'Edit Assessment' }));
    expect(screen.getByText('750')).toBeInTheDocument();
  }, 15_000);

  it('preserves assessment state when returning to Curator and resetting Phase 2 conversation', async () => {
    const user = userEvent.setup();
    await enterAssessmentFromWelcome(user);

    await user.type(screen.getByLabelText(/Organisation name/i), 'Zenith Corp');
    await user.type(screen.getByLabelText(/Employee count/i), '300');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Return to Curator and reset the conversation
    await user.click(screen.getByRole('button', { name: 'Back to Curator' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Bazaar Curator' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    // Assessment CTA reflects preserved in-progress state and re-opening keeps captured data
    const continueButtons = screen.getAllByRole('button', {
      name: 'Continue Assessment',
    });
    const headerContinue = continueButtons[0];
    expect(headerContinue).toBeDefined();
    if (headerContinue) {
      await user.click(headerContinue);
    }

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText(/Organisation name/i)).toHaveValue('Zenith Corp');
    expect(screen.getByLabelText(/Employee count/i)).toHaveValue('300');
  });
});
