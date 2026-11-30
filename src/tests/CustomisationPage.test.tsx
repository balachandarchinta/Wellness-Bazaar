import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { PRICING_ESTIMATE_DISCLAIMER } from '../data/servicePricing';

async function completeJourneyToComparison(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1 Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Orion FinTech');
  await user.click(screen.getByRole('button', { name: '~500' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 2 Workforce -> Step 3 Objectives
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(screen.getByLabelText('Mental wellbeing'));
  await user.click(screen.getByLabelText('Preventive health screening'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 4 Existing -> None
  await user.click(screen.getByLabelText('No existing programme'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 5 Budget & Duration -> 12 months
  await user.click(screen.getByLabelText('12 months'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 6 -> Review -> Confirm -> Analysis -> Confirm Profile
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
  await user.click(
    screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
  );

  // Navigate cleanly through Catalogue -> Templates -> Recommendations -> Comparison
  await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
  await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
  await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
  await user.click(screen.getByRole('button', { name: 'Open Package Comparison' }));
}

describe('Phase 10 Package Customisation & Indicative Pricing workspace', () => {
  it('supports recovery without selection, mandatory core protection, optional add/remove/restore, live pricing & breakdown, service inspection, reset, and context invalidation', async () => {
    const user = userEvent.setup({ delay: null });
    await completeJourneyToComparison(user);

    // 1. Enter Phase 10 without selecting a preferred programme -> verify recovery state
    await user.click(
      screen.getByRole('button', { name: 'Open Customisation Workspace' }),
    );
    expect(
      screen.getByRole('heading', {
        name: 'Select a Preferred Programme in Package Comparison First',
      }),
    ).toBeInTheDocument();

    // Return to Phase 9 Comparison via recovery CTA
    await user.click(screen.getByRole('button', { name: 'Go to Package Comparison' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Package Comparison' }),
    ).toBeInTheDocument();

    // 2. Load top 3 programmes into comparison and select preferred programme (Rank #1 is Preventive Health Programme)
    await user.click(screen.getByRole('button', { name: 'Compare Top 3 Programmes' }));
    const [selectPreferredBtn] = screen.getAllByRole('button', {
      name: 'Select for Phase 10',
    });
    if (!selectPreferredBtn) {
      throw new Error('Expected Select for Phase 10 button in Comparison matrix.');
    }
    await user.click(selectPreferredBtn);

    await user.click(
      screen.getByRole('button', { name: 'Customise Selected Programme' }),
    );

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Package Customisation & Indicative Pricing',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Orion FinTech')).toBeInTheDocument();
    expect(screen.getByText('Matches Original Template')).toBeInTheDocument();

    // Exact mandatory pricing disclaimer visible
    expect(screen.getByText(PRICING_ESTIMATE_DISCLAIMER)).toBeInTheDocument();

    // Core services are protected (Mandatory Core badges present, no Remove button on core)
    const coreSection = screen.getByRole('region', {
      name: /Core Programme Services/i,
    });
    expect(
      within(coreSection).queryByRole('button', { name: /Remove optional service/i }),
    ).not.toBeInTheDocument();
    expect(
      within(coreSection).getAllByText('Mandatory Core').length,
    ).toBeGreaterThanOrEqual(1);

    // Incomplete estimate warning visible because Mental Wellness includes Workplace Stress Management & Resilience Sessions (unpriced)
    expect(
      screen.getByText(/Partial estimate: 1 included service not priced/i),
    ).toBeInTheDocument();

    // 3. Remove the optional service -> diff tracks removal and shows quick-restore button
    await user.click(
      screen.getByRole('button', {
        name: 'Remove optional service Preventive Health Webinars & Awareness Campaigns',
      }),
    );
    expect(screen.getByText('1 modification')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /\+ Restore Preventive Health Webinars & Awareness Campaigns/i,
      }),
    ).toBeInTheDocument();

    // Restore the removed optional service -> back to Matches Original Template
    await user.click(
      screen.getByRole('button', {
        name: /\+ Restore Preventive Health Webinars & Awareness Campaigns/i,
      }),
    );
    expect(screen.getByText('Matches Original Template')).toBeInTheDocument();

    // 4. Add an eligible Phase 6 Catalogue add-on service
    const addonSelect = screen.getByLabelText('Select a catalogue service to add');
    await user.selectOptions(addonSelect, 'cat-fit-gym-membership');
    await user.click(screen.getByRole('button', { name: 'Add to Package' }));

    expect(
      screen.getByText(/Added: Multi-Centre Gym & Fitness Studio Access/i),
    ).toBeInTheDocument();

    // 5. Modify eligible employee count -> invalid 0 shows alert, valid 300 recalculates
    const headcountInput = screen.getByLabelText('Eligible employee count');
    fireEvent.change(headcountInput, { target: { value: '0' } });
    expect(
      screen.getByText(/Eligible employee count must be a whole number/i),
    ).toBeInTheDocument();

    fireEvent.change(headcountInput, { target: { value: '300' } });
    expect(screen.getAllByText('Eligible employee count').length).toBeGreaterThanOrEqual(
      2,
    );

    // 6. Change programme duration to 6 months
    const durationSelect = screen.getByLabelText(/Programme duration/i);
    await user.selectOptions(durationSelect, '6');
    expect(
      screen.getByText(/Estimated Priced Subtotal \(6 Months\)/i),
    ).toBeInTheDocument();

    // 7. Expand service-level pricing breakdown and inspect formulas
    await user.click(
      screen.getByText(/View service-level pricing breakdown & assumptions/i),
    );
    expect(screen.getAllByText(/Calculation:/i).length).toBeGreaterThanOrEqual(2);

    // 8. Inspect a catalogue service via reused Phase 6 ServiceDetailModal
    const [serviceInspectBtn] = screen.getAllByRole('button', {
      name: 'Employee Assistance Programme (EAP) & 1:1 Counselling',
    });
    if (!serviceInspectBtn) {
      throw new Error('Expected EAP catalogue service button.');
    }
    await user.click(serviceInspectBtn);
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: 'Back to Customisation' }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // 9. Reset to Original Template restores unmodified baseline
    await user.click(screen.getByRole('button', { name: 'Reset to Original Template' }));
    expect(screen.getByText('Matches Original Template')).toBeInTheDocument();

    // 10. Edit Assessment in Phase 3 -> verify stale preferred programme & customisation reset
    await user.click(screen.getByRole('button', { name: 'Back to Needs Analysis' }));
    const [editAssessmentBtn] = screen.getAllByRole('button', {
      name: 'Edit Assessment',
    });
    if (!editAssessmentBtn) {
      throw new Error('Expected Edit Assessment button.');
    }
    await user.click(editAssessmentBtn);
    await user.click(screen.getByRole('button', { name: 'Edit Wellness objectives' }));
    await user.click(screen.getByLabelText('OPD support'));
    await user.click(screen.getByRole('button', { name: 'Save & Return to Review' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));
    await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
    await user.click(
      screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
    );
    await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
    await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
    await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
    await user.click(screen.getByRole('button', { name: 'Open Package Comparison' }));

    // Stale preferred selection cleared -> Open Customisation Workspace shows recovery state
    await user.click(
      screen.getByRole('button', { name: 'Open Customisation Workspace' }),
    );
    expect(
      screen.getByRole('heading', {
        name: 'Select a Preferred Programme in Package Comparison First',
      }),
    ).toBeInTheDocument();
  }, 25_000);
});
