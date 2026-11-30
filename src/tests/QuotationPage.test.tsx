import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
  await user.type(screen.getByLabelText(/Organisation name/i), 'Zenith Cloud');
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

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 12 Indicative Quotation Generator end-to-end workspace', () => {
  it('generates 3-page quotation from Phase 10, switches to Phase 11 source, edits presentation safely, detects staleness, refreshes while preserving copy, preserves version history, and triggers print', async () => {
    const user = userEvent.setup({ delay: null });
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    await completeJourneyToCustomisation(user);

    // 1. Initiate quotation directly from Phase 10
    await user.click(
      screen.getByRole('button', { name: 'Generate Indicative Quotation' }),
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Indicative Quotation Generator' }),
    ).toBeInTheDocument();
    expect(screen.getByText('v1 · Generated')).toBeInTheDocument();

    // Verify exactly 3 pages rendered cleanly with Page 1/2/3 footers & verbatim disclaimer
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Why Wellness Bazaar?' }),
    ).toBeInTheDocument();
    expect(screen.getByText(new RegExp(PRICING_ESTIMATE_DISCLAIMER))).toBeInTheDocument();

    // Page 2 tabular structure headers
    expect(screen.getByRole('columnheader', { name: 'S.No' })).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: 'Service / Component' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: 'Coverage / Details' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Type' })).toBeInTheDocument();

    // 2. Switch source to Phase 11 Segmented & Tiered -> creates v2 & renders segment table on Page 2
    await user.selectOptions(screen.getByLabelText('Source:'), 'phase11_segmented');
    expect(screen.getByText('v2 · Generated')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Workforce Segments & Benefit Tiers' }),
    ).toBeInTheDocument();

    // 3. Edit presentation copy -> transitions to v2 · Revised without mutating Phase 10/11
    const titleInput = screen.getByLabelText('Programme title');
    fireEvent.change(titleInput, {
      target: { value: 'Zenith Cloud FY27 Corporate Wellbeing Proposal' },
    });
    expect(screen.getByText('v2 · Revised')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Zenith Cloud FY27 Corporate Wellbeing Proposal',
      }),
    ).toBeInTheDocument();

    const notesInput = screen.getByLabelText(/Additional notes/i);
    fireEvent.change(notesInput, {
      target: { value: 'Target onboarding start: Q2 FY27.' },
    });
    const page3 = screen.getByLabelText('Quotation Page 3: Why Wellness Bazaar?');
    expect(
      within(page3).getByText('Target onboarding start: Q2 FY27.'),
    ).toBeInTheDocument();

    // 4. Inspect historical v1 via Version selector -> read-only notice shown -> switch back to v2
    await user.selectOptions(screen.getByLabelText('Version:'), '1');
    expect(
      screen.getByText(/Viewing an earlier read-only snapshot/i),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Switch to Latest Version' }));
    expect(screen.getByText('v2 · Revised')).toBeInTheDocument();

    // 5. Return to Phase 10 -> verify Phase 10 baseline NOT mutated -> change headcount to 400 -> return to Phase 12 -> stale detected!
    await user.click(
      screen.getByRole('button', { name: 'Back to Package Customisation' }),
    );
    expect(screen.getByText('Matches Original Template')).toBeInTheDocument();

    const headcountInput = screen.getByLabelText('Eligible employee count');
    fireEvent.change(headcountInput, { target: { value: '400' } });

    await user.click(
      screen.getByRole('button', { name: 'Generate Indicative Quotation' }),
    );
    expect(screen.getByText('Quotation Out of Sync with Programme')).toBeInTheDocument();

    // Refresh & Keep Copy -> creates v3 preserving custom Programme title while reconciling workforce to 400
    await user.click(screen.getByRole('button', { name: /Refresh & Keep Copy/i }));
    expect(screen.getByText('v3 · Revised')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Zenith Cloud FY27 Corporate Wellbeing Proposal',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/400 employees/i).length).toBeGreaterThanOrEqual(1);

    // 6. Trigger Print / Save PDF -> invokes window.print() and marks Ready for Export
    await user.click(screen.getByRole('button', { name: 'Print / Save PDF (3 Pages)' }));
    expect(printSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('v3 · Ready for Export')).toBeInTheDocument();
  }, 25_000);
});
