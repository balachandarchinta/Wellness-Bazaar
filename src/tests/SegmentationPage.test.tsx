import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { PRICING_ESTIMATE_DISCLAIMER } from '../data/servicePricing';

async function completeJourneyToCustomisation(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1 Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Apex Global Corp');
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

  // Step 5 Duration -> 12 months
  await user.click(screen.getByLabelText('12 months'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 6 -> Review -> Confirm -> Analysis -> Confirm Profile
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
  await user.click(
    screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
  );

  // Catalogue -> Templates -> Recommendations -> Comparison -> Select Preferred -> Customisation
  await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
  await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
  await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
  await user.click(screen.getByRole('button', { name: 'Open Package Comparison' }));
  await user.click(screen.getByRole('button', { name: 'Compare Top 3 Programmes' }));

  const [selectPreferredBtn] = screen.getAllByRole('button', {
    name: 'Select for Phase 10',
  });
  if (!selectPreferredBtn) {
    throw new Error('Expected Select for Phase 10 button.');
  }
  await user.click(selectPreferredBtn);
  await user.click(screen.getByRole('button', { name: 'Customise Selected Programme' }));
}

describe('Phase 11 Workforce Segmentation & Tiered Offerings workspace', () => {
  it('supports segment CRUD, workforce reconciliation, custom tiers, corporate-wide deduplication, tier comparison, modal inspection, Phase 10 isolation, and context sync', async () => {
    const user = userEvent.setup({ delay: null });
    await completeJourneyToCustomisation(user);

    // Verify Phase 10 handoff CTA is present and navigate to Phase 11
    expect(screen.getByText('Step 10 · Ready')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Configure Workforce Segments & Tiers' }),
    );

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Workforce Segmentation & Tiered Offerings',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Apex Global Corp')).toBeInTheDocument();
    expect(screen.getByText('100% Workforce Allocated')).toBeInTheDocument();
    expect(screen.getByText(PRICING_ESTIMATE_DISCLAIMER)).toBeInTheDocument();
    expect(screen.getByText('Coming in Phase 12')).toBeInTheDocument();

    // 1. Add a custom workforce segment -> triggers over-allocation error (500 + 25 = 525 > 500)
    await user.type(
      screen.getByLabelText('New segment name'),
      'Voluntary Fitness Cohort',
    );
    await user.click(screen.getByRole('button', { name: 'Add Segment' }));
    expect(screen.getByText(/Over-Allocated by 25/i)).toBeInTheDocument();
    expect(
      screen.getByText(/exceed the corporate workforce baseline/i),
    ).toBeInTheDocument();

    // Remove the newly added segment -> returns cleanly to 100% allocated
    await user.click(
      screen.getByRole('button', {
        name: 'Remove segment Voluntary Fitness Cohort',
      }),
    );
    expect(screen.getByText('100% Workforce Allocated')).toBeInTheDocument();

    // 2. Under-allocate a segment -> unallocated employees clearly flagged
    const [firstCountInput] = screen.getAllByLabelText('Assigned employees');
    if (!firstCountInput) {
      throw new Error('Expected Assigned employees input.');
    }
    fireEvent.change(firstCountInput, { target: { value: '200' } });
    expect(screen.getByText(/125 Unallocated/i)).toBeInTheDocument();

    // Use Entire Workforce preset -> cleanly allocates all 500 to one segment
    await user.click(
      screen.getByRole('button', {
        name: /Use Single .*Entire Workforce.* Segment/i,
      }),
    );
    expect(screen.getByText('100% Workforce Allocated')).toBeInTheDocument();

    // Reset back to 3 default segments
    await user.click(screen.getByRole('button', { name: 'Reset to Phase 10 Defaults' }));
    expect(screen.getByText('Workforce Segments (3)')).toBeInTheDocument();

    // 3. Switch to Benefit Tiers tab -> create custom tier & add a Phase 6 service
    await user.click(screen.getByRole('tab', { name: 'Benefit Tiers' }));
    await user.type(screen.getByLabelText('New tier name'), 'Executive Care');
    await user.click(screen.getByRole('button', { name: 'Create Benefit Tier' }));
    expect(
      screen.getByRole('heading', { level: 3, name: 'Executive Care' }),
    ).toBeInTheDocument();

    const addToExecSelect = screen.getByLabelText(
      'Select catalogue service to add to Executive Care',
    );
    await user.selectOptions(addToExecSelect, 'cat-cc-elder-care');
    const addToTierButtons = screen.getAllByRole('button', { name: 'Add to Tier' });
    const lastAddToTierBtn = addToTierButtons[addToTierButtons.length - 1];
    if (!lastAddToTierBtn) {
      throw new Error('Expected Add to Tier button.');
    }
    await user.click(lastAddToTierBtn);
    expect(
      screen.getByText(
        /Added "Elder Care & Parent Wellness Coordination" to tier "Executive Care"/i,
      ),
    ).toBeInTheDocument();

    // 4. Switch to Corporate-Wide Services tab -> add corporate-wide service with deduplication notice
    await user.click(screen.getByRole('tab', { name: 'Corporate-Wide Services' }));
    await user.selectOptions(
      screen.getByLabelText('Select corporate-wide catalogue service'),
      'cat-dw-habit-platform',
    );
    await user.click(screen.getByRole('button', { name: 'Add Corporate-Wide' }));
    expect(
      screen.getByText(/deduplicated from tiers and segments to avoid double counting/i),
    ).toBeInTheDocument();

    // 5. Switch to Tier Comparison tab -> toggle Highlight Differences Only & inspect service modal
    await user.click(screen.getByRole('tab', { name: 'Tier Comparison' }));
    const diffBtn = screen.getByRole('button', { name: 'Highlight Differences Only' });
    await user.click(diffBtn);
    expect(diffBtn).toHaveAttribute('aria-pressed', 'true');

    // Expand service-level cost & coverage breakdown
    await user.click(screen.getByText(/View service-level cost & coverage breakdown/i));

    // Inspect a catalogue service modal
    const [inspectBtn] = screen.getAllByRole('button', {
      name: 'Elder Care & Parent Wellness Coordination',
    });
    if (!inspectBtn) {
      throw new Error('Expected Elder Care service button in Tier Comparison.');
    }
    await user.click(inspectBtn);
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: 'Back to Segmentation' }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // 6. Return to Phase 10 -> confirm Phase 10 baseline was NOT silently mutated; modify Phase 10 headcount -> verify Phase 11 syncs cleanly
    await user.click(
      screen.getByRole('button', { name: 'Back to Package Customisation' }),
    );
    expect(screen.getByText('Matches Original Template')).toBeInTheDocument();

    const headcountInput = screen.getByLabelText('Eligible employee count');
    fireEvent.change(headcountInput, { target: { value: '400' } });

    await user.click(
      screen.getByRole('button', { name: 'Configure Workforce Segments & Tiers' }),
    );
    expect(screen.getByText(/Context Synchronised:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Covering 400 allocated of 400 employees/i),
    ).toBeInTheDocument();
  }, 25_000);
});
