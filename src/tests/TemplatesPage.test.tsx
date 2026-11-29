import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function completeJourneyToTemplates(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1 Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Apex BioSystems');
  await user.click(screen.getByRole('button', { name: '~500' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 2 Workforce -> Step 3 Objectives
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByLabelText('Preventive health screening'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Steps 4–6 -> Review -> Confirm
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

  // Phase 4 Analysis -> Confirm Profile
  await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
  await user.click(
    screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
  );

  // Phase 5 Scenarios -> modify Scenario A headcount to 650
  await user.click(screen.getByRole('button', { name: 'Explore Scenarios' }));
  const empInput = screen.getByLabelText(/Employee count/i);
  await user.clear(empInput);
  await user.type(empInput, '650');
  await user.click(screen.getByRole('button', { name: 'Recalculate Scenario' }));

  // Phase 6 Catalogue -> apply search query "EAP"
  await user.click(screen.getByRole('button', { name: 'Explore Wellness Catalogue' }));
  await user.type(screen.getByLabelText(/Search services by name/i), 'EAP');

  // Phase 7 Templates
  await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
}

describe('Phase 7 Wellness Programme Templates workspace, detail modal, and state preservation', () => {
  it('supports discovery, combined filters, empty state, detail modal with nested catalogue service inspection, and preserves Phase 3–6 state', async () => {
    const user = userEvent.setup({ delay: null });
    await completeJourneyToTemplates(user);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Programme Templates' }),
    ).toBeInTheDocument();

    // Confirmed read-only context from Phase 3 & 4
    expect(screen.getByText('Apex BioSystems')).toBeInTheDocument();
    expect(screen.getByText(/500 employees/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'View Recommendations' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing 6 of 6 templates/i)).toBeInTheDocument();

    // Category pill filter
    const categoryGroup = screen.getByRole('group', {
      name: /Filter templates by programme category/i,
    });
    await user.click(within(categoryGroup).getByRole('button', { name: /OPD Access/i }));
    expect(screen.getByText(/Showing 1 of 6 templates/i)).toBeInTheDocument();
    expect(screen.getByText('OPD Access Programme')).toBeInTheDocument();

    // Combine with incompatible duration (3 months) -> empty state -> reset
    await user.selectOptions(screen.getByLabelText(/Supported duration/i), '3');
    expect(
      screen.getByRole('heading', { name: 'No matching programme templates found' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset all filters' }));
    expect(screen.getByText(/Showing 6 of 6 templates/i)).toBeInTheDocument();

    // Combined filter: 6 months + Home Collection / Visit -> Preventive Health & Chronic Care
    await user.selectOptions(screen.getByLabelText(/Supported duration/i), '6');
    await user.selectOptions(screen.getByLabelText(/Delivery mode/i), 'home_collection');
    expect(screen.getByText(/Showing 2 of 6 templates/i)).toBeInTheDocument();

    // Search narrows down to Preventive Health Programme
    const searchInput = screen.getByLabelText(/Search templates by name/i);
    await user.type(searchInput, 'Health Camp');
    expect(screen.getByText(/Showing 1 of 6 templates/i)).toBeInTheDocument();

    // Open Template Detail Modal
    const detailTrigger = screen.getByRole('button', {
      name: /View template details for Preventive Health Programme/i,
    });
    await user.click(detailTrigger);

    const templateDialog = screen.getByRole('dialog');
    expect(
      within(templateDialog).getByRole('heading', {
        name: 'Preventive Health Programme',
      }),
    ).toBeInTheDocument();
    expect(
      within(templateDialog).getByText('Annual Preventive Health Check-Up Package'),
    ).toBeInTheDocument();
    expect(
      within(templateDialog).getByText(/Illustrative Rollout Timeline \(12 Months\)/i),
    ).toBeInTheDocument();

    // Drill into a referenced Phase 6 catalogue service directly from inside Template Detail
    const [firstInspectButton] = within(templateDialog).getAllByRole('button', {
      name: /Inspect catalogue service/i,
    });
    if (!firstInspectButton) {
      throw new Error('Expected at least one inspect catalogue service button.');
    }
    await user.click(firstInspectButton);

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(2);
    const serviceDialog = dialogs[1];
    if (!serviceDialog) {
      throw new Error('Expected nested service detail dialog.');
    }
    expect(
      within(serviceDialog).getByRole('heading', {
        name: 'Annual Preventive Health Check-Up Package',
      }),
    ).toBeInTheDocument();

    // First Escape closes ONLY nested Service Detail modal; Template Detail remains open
    await user.keyboard('{Escape}');
    const remainingDialogs = screen.getAllByRole('dialog');
    expect(remainingDialogs).toHaveLength(1);
    const remainingTemplateDialog = remainingDialogs[0];
    if (!remainingTemplateDialog) {
      throw new Error('Expected template detail dialog to remain open.');
    }
    expect(
      within(remainingTemplateDialog).getByRole('heading', {
        name: 'Preventive Health Programme',
      }),
    ).toBeInTheDocument();

    // Second Escape closes Template Detail modal and restores focus to card trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(detailTrigger).toHaveFocus();

    // Navigate back to Phase 6 Catalogue -> search "EAP" preserved
    await user.click(screen.getByRole('button', { name: 'Back to Wellness Catalogue' }));
    expect(screen.getByLabelText(/Search services by name/i)).toHaveValue('EAP');

    // Navigate back to Phase 5 Scenarios -> Scenario A "650" preserved
    await user.click(
      screen.getByRole('button', { name: 'Back to Scenario Exploration' }),
    );
    expect(screen.getByLabelText(/Employee count/i)).toHaveValue('650');

    // Return to Phase 7 Templates via Catalogue -> search "Health Camp" preserved
    await user.click(screen.getByRole('button', { name: 'Explore Wellness Catalogue' }));
    await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
    expect(screen.getByLabelText(/Search templates by name/i)).toHaveValue('Health Camp');

    // Navigate back to Phase 4 Analysis -> confirmed profile intact
    await user.click(screen.getByRole('button', { name: 'Back to Needs Analysis' }));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Wellness Needs Profile Confirmed',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Apex BioSystems')).toBeInTheDocument();
  }, 20_000);
});
