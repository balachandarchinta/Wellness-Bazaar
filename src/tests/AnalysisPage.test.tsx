import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function completeAssessmentToConfirmed(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section to be present.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1: Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Nova Retail Ltd');
  await user.click(screen.getByRole('button', { name: '~500' }));
  await user.click(screen.getByLabelText('Multi-location organisation'));
  await user.type(screen.getByLabelText(/Number of locations/i), '4');
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 2: Workforce
  await user.click(screen.getByLabelText(/Mixed workforce/i));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 3: Objectives
  await user.click(screen.getByLabelText('Preventive health screening'));
  await user.click(screen.getByLabelText('Mental wellbeing'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 4: Existing programmes
  await user.click(screen.getByLabelText('Mental wellbeing programme'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 5: Budget & Duration
  await user.click(screen.getByLabelText(/Budget per employee per year/i));
  await user.type(
    screen.getByLabelText(/Approximate or minimum \(₹ \/ employee \/ year\)/i),
    '3000',
  );
  await user.click(screen.getByLabelText('12 months'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 6: Special requirements -> Review -> Confirm
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));
}

describe('Phase 4 Wellness Needs Analysis workflow', () => {
  it('transitions from confirmed assessment to Analysis, renders all 8 sections, recalculates after assessment edits, and confirms profile', async () => {
    const user = userEvent.setup({ delay: null });
    await completeAssessmentToConfirmed(user);

    // Transition from confirmed Phase 3 Assessment to Phase 4 Analysis
    await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Needs Analysis' }),
    ).toBeInTheDocument();

    const progressNav = screen.getByRole('navigation', {
      name: 'Wellness curation progress',
    });
    expect(within(progressNav).getByText('Analyse').closest('li')).toHaveAttribute(
      'aria-current',
      'step',
    );

    // Verify key sections and accessible coverage table
    expect(
      screen.getByRole('heading', { level: 2, name: 'Nova Retail Ltd' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Workforce Profile Interpretation' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Wellness Priorities & Rationale' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: 'Stated Objective' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Commercial, Scale & Operational Boundaries',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Key Factors for Programme Design' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Analytical Limitations' }),
    ).toBeInTheDocument();

    // Confirm Wellness Needs Profile
    await user.click(
      screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Wellness Needs Profile Confirmed',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Explore Scenarios' })).toBeInTheDocument();

    // Return to Analysis works cleanly
    await user.click(screen.getByRole('button', { name: 'Return to Analysis' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Nova Retail Ltd' }),
    ).toBeInTheDocument();

    // Edit underlying Assessment -> verify recalculated analysis & reset confirmation state
    const editButtons = screen.getAllByRole('button', { name: 'Edit Assessment' });
    const headerEditButton = editButtons[0];
    if (!headerEditButton) {
      throw new Error('Expected Edit Assessment button to be present.');
    }
    await user.click(headerEditButton);
    await user.click(screen.getByRole('button', { name: 'Edit Organisation profile' }));
    const employeeInput = screen.getByLabelText(/Employee count/i);
    await user.clear(employeeInput);
    await user.type(employeeInput, '1200');
    await user.click(screen.getByRole('button', { name: 'Save & Return to Review' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

    // Since assessment changed, profile confirmation reset and all analysis sections recalculated
    await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
    expect(screen.getAllByText(/1,200 employees/i).length).toBeGreaterThanOrEqual(4);
    expect(
      screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
    ).toBeInTheDocument();

    // Back to Assessment returns to confirmed assessment screen cleanly
    await user.click(screen.getByRole('button', { name: 'Back to Assessment' }));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Corporate wellness assessment confirmed',
      }),
    ).toBeInTheDocument();
  }, 15_000);
});
