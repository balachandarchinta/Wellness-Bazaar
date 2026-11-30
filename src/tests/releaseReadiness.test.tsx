import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { PRICING_ESTIMATE_DISCLAIMER } from '../data/servicePricing';

describe('Phase 13 Release Readiness — Full Cross-Phase Integration & State Integrity', () => {
  it('completes the cohesive Phases 1–12 journey, reconciles Phase 10/11/12 pricing, prompts non-destructively on Phase 10→11 quotation source switch, and cascades upstream assessment edits', async () => {
    const user = userEvent.setup({ delay: null });
    render(<App />);

    // Phase 1: Welcome Experience
    const hero = document.getElementById('hero');
    if (!hero) {
      throw new Error('Expected hero section on Welcome screen.');
    }
    expect(within(hero).getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(within(hero).getByText(/Curate a healthier workforce/i)).toBeInTheDocument();

    // Phase 2: Conversational Wellness Curator (text-first fallback check)
    await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
    const messageInput = screen.getByLabelText(/Message the Wellness Bazaar curator/i);
    fireEvent.change(messageInput, {
      target: { value: 'We have 500 employees focused on mental wellbeing' },
    });
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(
      screen.getByText('We have 500 employees focused on mental wellbeing'),
    ).toBeInTheDocument();

    // Phase 3: Corporate Wellness Assessment
    await user.click(screen.getByRole('button', { name: 'Start Assessment' }));
    await user.type(screen.getByLabelText(/Organisation name/i), 'Zenith Cloud');
    await user.click(screen.getByRole('button', { name: '~500' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByLabelText('Mental wellbeing'));
    await user.click(screen.getByLabelText('Preventive health screening'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByLabelText('No existing programme'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByLabelText('12 months'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

    // Phase 4: Wellness Needs Analysis
    await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
    await user.click(
      screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
    );

    // Phase 5: Scenario Exploration -> Phase 6: Catalogue
    await user.click(screen.getByRole('button', { name: 'Explore Scenarios' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Scenario Exploration' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Explore Wellness Catalogue' }));

    // Phase 6 -> Phase 7 -> Phase 8 -> Phase 9
    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Catalogue' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
    await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
    await user.click(screen.getByRole('button', { name: 'Open Package Comparison' }));
    await user.click(screen.getByRole('button', { name: 'Compare Top 3 Programmes' }));

    const [selectPreferredBtn] = screen.getAllByRole('button', {
      name: 'Select for Phase 10',
    });
    if (!selectPreferredBtn) {
      throw new Error('Expected Select for Phase 10 button in comparison matrix.');
    }
    await user.click(selectPreferredBtn);

    // Phase 10: Package Customisation & Illustrative Pricing
    await user.click(
      screen.getByRole('button', { name: 'Customise Selected Programme' }),
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Package Customisation & Indicative Pricing',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('₹6,45,000').length).toBeGreaterThan(0);

    // Phase 12 from Phase 10 -> v1 matches Phase 10 total cleanly
    await user.click(
      screen.getByRole('button', { name: 'Generate Indicative Quotation' }),
    );
    const controlsCard = screen.getByRole('region', {
      name: 'Quotation version and controls',
    });
    expect(within(controlsCard).getByText('v1 · Generated')).toBeInTheDocument();
    expect(within(controlsCard).getByText('₹6,45,000')).toBeInTheDocument();
    expect(screen.getByText(new RegExp(PRICING_ESTIMATE_DISCLAIMER))).toBeInTheDocument();

    // Edit copy on v1 so we verify non-destructive preservation on source switch
    fireEvent.change(screen.getByLabelText('Programme title'), {
      target: { value: 'Zenith Cloud Board Wellness Proposal' },
    });
    expect(within(controlsCard).getByText('v1 · Revised')).toBeInTheDocument();

    // Navigate to Phase 11 Workforce Segmentation & verify consolidated pricing
    await user.click(screen.getByRole('button', { name: 'Back to Segments & Tiers' }));
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Workforce Segmentation & Tiered Offerings',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('₹12,65,850').length).toBeGreaterThan(0);

    // Click Generate Indicative Quotation from Phase 11 -> non-destructive source-switch prompt
    await user.click(
      screen.getByRole('button', { name: 'Generate Indicative Quotation' }),
    );
    const refreshedControls = screen.getByRole('region', {
      name: 'Quotation version and controls',
    });
    expect(within(refreshedControls).getByText('v1 · Revised')).toBeInTheDocument();
    expect(
      within(refreshedControls).getByText(/You opened Quotation from/i),
    ).toBeInTheDocument();
    expect(
      within(refreshedControls).getByText('Phase 11 Segmented & Tiered Programme'),
    ).toBeInTheDocument();

    // Accept switch -> creates v2 from Phase 11 while preserving custom programme title
    await user.click(
      within(refreshedControls).getByRole('button', {
        name: 'Generate v2 from Phase 11',
      }),
    );
    expect(within(refreshedControls).getByText('v2 · Revised')).toBeInTheDocument();
    expect(within(refreshedControls).getByText('₹12,65,850')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Zenith Cloud Board Wellness Proposal',
      }),
    ).toBeInTheDocument();

    // Verify zero browser storage persistence across entire journey
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);

    // Upstream Phase 3 edit invalidation cascade -> clears Phase 9 preferred selection & marks quotation stale
    await user.click(screen.getByRole('button', { name: 'Back to Comparison' }));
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

    // Return to Comparison -> stale Phase 10 selection cleared & context updated notice shown
    await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
    await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
    await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
    await user.click(screen.getByRole('button', { name: 'Open Package Comparison' }));
    expect(screen.getByText(/Context updated:/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Selected for Phase 10 Customisation:/i),
    ).not.toBeInTheDocument();

    // Re-select programme -> open Customisation -> open Quotation -> verify stale detection on existing v2
    const [reselectPreferredBtn] = screen.getAllByRole('button', {
      name: 'Select for Phase 10',
    });
    if (!reselectPreferredBtn) {
      throw new Error('Expected Select for Phase 10 button after context update.');
    }
    await user.click(reselectPreferredBtn);
    await user.click(
      screen.getByRole('button', { name: 'Customise Selected Programme' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Generate Indicative Quotation' }),
    );
    expect(screen.getByText('Quotation Out of Sync with Programme')).toBeInTheDocument();
  }, 25_000);
});
