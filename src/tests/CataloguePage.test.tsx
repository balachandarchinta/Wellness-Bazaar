import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function completeUpToScenarios(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1 Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Meridian HealthTech');
  await user.click(screen.getByRole('button', { name: '~500' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 2 Workforce -> continue
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 3 Objectives
  await user.click(screen.getByLabelText('Preventive health screening'));
  await user.click(screen.getByLabelText('Mental wellbeing'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 4 Existing -> Step 5 Budget -> Step 6 Special -> Review -> Confirm
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

  // Phase 4 Analysis -> Confirm Profile
  await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
  await user.click(
    screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
  );
}

describe('Phase 6 Wellness Catalogue workspace, details, and state preservation', () => {
  it('supports search, combined filters, empty state, accessible detail view, and preserves Phase 3–5 state across navigation', async () => {
    const user = userEvent.setup({ delay: null });
    await completeUpToScenarios(user);

    // Enter Phase 5 Scenarios and modify an input to verify Phase 5 state preservation later
    await user.click(screen.getByRole('button', { name: 'Explore Scenarios' }));
    const empInput = screen.getByLabelText(/Employee count/i);
    await user.clear(empInput);
    await user.type(empInput, '750');
    await user.click(screen.getByRole('button', { name: 'Recalculate Scenario' }));

    // Transition into Phase 6 Wellness Catalogue
    await user.click(screen.getByRole('button', { name: 'Explore Wellness Catalogue' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Catalogue' }),
    ).toBeInTheDocument();

    // Confirmed Assessment & Needs Profile context displayed
    expect(screen.getByText('Meridian HealthTech')).toBeInTheDocument();
    expect(screen.getByText(/500 employees/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Explore Programme Templates' }),
    ).toBeInTheDocument();

    // Initial full catalogue count rendered
    expect(screen.getByText(/Showing 22 of 22 services/i)).toBeInTheDocument();

    // Category pill filter works
    const categoryGroup = screen.getByRole('group', {
      name: /Filter catalogue by wellness category/i,
    });
    await user.click(
      within(categoryGroup).getByRole('button', { name: /OPD Services/i }),
    );
    expect(screen.getByText(/Showing 4 of 22 services/i)).toBeInTheDocument();
    expect(screen.getByText('Dental & Vision Care OPD Benefit')).toBeInTheDocument();

    // Combine with Delivery mode + Family applicability filter
    await user.selectOptions(screen.getByLabelText(/Delivery mode/i), 'in_clinic');
    await user.selectOptions(
      screen.getByLabelText(/Family applicability/i),
      'employee_and_dependents',
    );
    expect(screen.getByText(/Showing 1 of 22 services/i)).toBeInTheDocument();
    expect(screen.getByText('OPD Consultation & Pharmacy Wallet')).toBeInTheDocument();

    // Search query yielding empty state & recovery via Reset all filters
    const searchInput = screen.getByLabelText(/Search services by name/i);
    await user.type(searchInput, 'nonexistent-service-xyz');
    expect(
      screen.getByRole('heading', { name: 'No matching wellness services found' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset all filters' }));
    expect(screen.getByText(/Showing 22 of 22 services/i)).toBeInTheDocument();

    // Search by tag/keyword and open Service Detail modal
    await user.type(searchInput, 'EAP');
    expect(screen.getByText(/Showing 1 of 22 services/i)).toBeInTheDocument();

    const detailButton = screen.getByRole('button', {
      name: /View details for Employee Assistance Programme/i,
    });
    await user.click(detailButton);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByRole('heading', {
        name: /Employee Assistance Programme \(EAP\)/i,
      }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/Indicative Price Range/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Data Disclaimer:/i)).toBeInTheDocument();

    // Escape closes modal and restores focus to trigger button
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(detailButton).toHaveFocus();

    // Open a service without indicativePrice (On-Site Workplace Health Camp) and verify clean render
    await user.clear(searchInput);
    await user.type(searchInput, 'On-Site Workplace Health Camp');
    await user.click(
      screen.getByRole('button', {
        name: /View details for On-Site Workplace Health Camp/i,
      }),
    );
    const campDialog = screen.getByRole('dialog');
    expect(
      within(campDialog).queryByText(/Indicative Price Range/i),
    ).not.toBeInTheDocument();
    await user.click(
      within(campDialog).getByRole('button', { name: 'Back to Catalogue' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Navigate back to Phase 5 Scenarios -> verify Scenario A edit (750) is preserved
    await user.click(
      screen.getByRole('button', { name: 'Back to Scenario Exploration' }),
    );
    expect(screen.getByLabelText(/Employee count/i)).toHaveValue('750');

    // Navigate back to Catalogue -> verify Catalogue search query is preserved
    await user.click(screen.getByRole('button', { name: 'Explore Wellness Catalogue' }));
    expect(screen.getByLabelText(/Search services by name/i)).toHaveValue(
      'On-Site Workplace Health Camp',
    );

    // Navigate back to Phase 4 Analysis -> verify confirmed Needs Profile & Phase 3 data intact
    await user.click(
      screen.getByRole('button', { name: 'Back to Wellness Needs Analysis' }),
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Wellness Needs Profile Confirmed',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Meridian HealthTech')).toBeInTheDocument();

    // Direct entry to Catalogue from Confirmed Needs Profile also works
    await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Catalogue' }),
    ).toBeInTheDocument();
  }, 20_000);
});
