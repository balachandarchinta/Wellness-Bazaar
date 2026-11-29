import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function completeJourneyToRecommendations(
  user: ReturnType<typeof userEvent.setup>,
) {
  render(<App />);
  const hero = document.getElementById('hero');
  if (!hero) {
    throw new Error('Expected hero section.');
  }

  await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));
  await user.click(screen.getByRole('button', { name: 'Start Assessment' }));

  // Step 1 Organisation
  await user.type(screen.getByLabelText(/Organisation name/i), 'Helios Systems');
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

  // Navigate cleanly to Phase 8 Recommendations
  await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
  await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
  await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
}

describe('Phase 9 Package Comparison workspace, selection limits, and context reconciliation', () => {
  it('enforces selection limits, renders side-by-side comparison, supports differences-only toggle, service inspection, Phase 10 selection, and reconciles on assessment edits', async () => {
    const user = userEvent.setup({ delay: null });
    await completeJourneyToRecommendations(user);

    // Add 3 programmes directly from Phase 8 recommendation cards
    await user.click(
      screen.getByRole('button', {
        name: 'Add Preventive Health Programme to comparison',
      }),
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Add Mental Wellness Programme to comparison',
      }),
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Add Everyday Wellness Programme to comparison',
      }),
    );

    // 4th programme button should be disabled due to 3/3 comparison limit
    const fourthAddBtn = screen.getByRole('button', {
      name: 'Add OPD Access Programme to comparison',
    });
    expect(fourthAddBtn).toBeDisabled();
    expect(screen.getByText('3 / 3 selected')).toBeInTheDocument();

    // Enter Phase 9 Package Comparison workspace
    await user.click(screen.getByRole('button', { name: /Compare Selected \(3\)/i }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Package Comparison' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Helios Systems')).toBeInTheDocument();
    expect(screen.getByText('Coming in Phase 10')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Where Programmes Meaningfully Differ' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Areas of Overlap Across Selection' }),
    ).toBeInTheDocument();

    // Toggle "Highlight differences only"
    const diffToggle = screen.getByRole('button', {
      name: /Highlight differences only/i,
    });
    await user.click(diffToggle);
    expect(diffToggle).toHaveAttribute('aria-pressed', 'true');
    // Budget feasibility does not differ across programmes -> hidden in differences-only mode
    expect(screen.queryByText('Budget Feasibility')).not.toBeInTheDocument();
    await user.click(diffToggle);
    expect(screen.getAllByText('Budget Feasibility').length).toBeGreaterThanOrEqual(1);

    // Inspect a catalogue service from the Service Coverage Matrix
    const [eapServiceBtn] = screen.getAllByRole('button', {
      name: 'Employee Assistance Programme (EAP) & 1:1 Counselling',
    });
    if (!eapServiceBtn) {
      throw new Error('Expected EAP service button in service matrix.');
    }
    await user.click(eapServiceBtn);
    const serviceDialog = screen.getByRole('dialog');
    expect(
      within(serviceDialog).getByRole('button', { name: 'Back to Comparison' }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Select a preferred programme for Phase 10 customisation
    const [selectPhase10Btn] = screen.getAllByRole('button', {
      name: 'Select for Phase 10',
    });
    if (!selectPhase10Btn) {
      throw new Error('Expected Select for Phase 10 button.');
    }
    await user.click(selectPhase10Btn);
    expect(screen.getByText(/Selected for Phase 10 Customisation:/i)).toBeInTheDocument();

    // Remove 2 programmes -> drops to 1 selected -> insufficient state displayed cleanly
    await user.click(
      screen.getByRole('button', {
        name: 'Remove Everyday Wellness Programme from comparison',
      }),
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Remove Mental Wellness Programme from comparison',
      }),
    );
    expect(
      screen.getByRole('heading', {
        name: 'Select at least one more programme to compare',
      }),
    ).toBeInTheDocument();

    // One-click "Compare Top 3 Programmes" restores 3 programmes cleanly
    await user.click(screen.getByRole('button', { name: 'Compare Top 3 Programmes' }));
    expect(screen.getByText('3 / 3 selected')).toBeInTheDocument();

    // Select Phase 10 preferred programme, then edit Assessment -> verify context update notice & stale preferred invalidation
    const [selectPreferredAgain] = screen.getAllByRole('button', {
      name: 'Select for Phase 10',
    });
    if (!selectPreferredAgain) {
      throw new Error('Expected Select for Phase 10 button.');
    }
    await user.click(selectPreferredAgain);
    expect(screen.getByText(/Selected for Phase 10 Customisation:/i)).toBeInTheDocument();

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
  }, 25_000);
});
