import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function completeFullJourneyToRecommendations(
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
  await user.type(screen.getByLabelText(/Organisation name/i), 'NovaCare Global');
  await user.click(screen.getByRole('button', { name: '~500' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 2 Workforce
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 3 Objectives -> Mental wellbeing
  await user.click(screen.getByLabelText('Mental wellbeing'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 4 Existing -> None
  await user.click(screen.getByLabelText('No existing programme'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 5 Budget & Duration -> 12 months
  await user.click(screen.getByLabelText('12 months'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));

  // Step 6 Special -> Review -> Confirm
  await user.click(screen.getByRole('button', { name: 'Review Assessment' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

  // Phase 4 Analysis -> Confirm Profile
  await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
  await user.click(
    screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
  );

  // Phase 5 Scenarios -> Phase 6 Catalogue -> Phase 7 Templates -> Phase 8 Recommendations
  await user.click(screen.getByRole('button', { name: 'Explore Scenarios' }));
  await user.click(screen.getByRole('button', { name: 'Explore Wellness Catalogue' }));
  await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
  await user.click(screen.getByRole('button', { name: 'View Recommendations' }));
}

describe('Phase 8 Explainable Recommendation Engine workspace and end-to-end integration', () => {
  it('generates ranked explainable recommendations, supports detail/service inspection, filters, and recomputes cleanly after assessment edits', async () => {
    const user = userEvent.setup({ delay: null });
    await completeFullJourneyToRecommendations(user);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Programme Recommendations' }),
    ).toBeInTheDocument();
    expect(screen.getByText('NovaCare Global')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Open Package Comparison' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing 6 of 6 recommendations/i)).toBeInTheDocument();

    // Mental Wellness Programme should rank #1 for mental_wellbeing + none + 12_months
    const cards = screen.getAllByRole('article');
    const firstCard = cards[0];
    if (!firstCard) {
      throw new Error('Expected at least one recommendation card.');
    }
    expect(within(firstCard).getByText('Rank #1')).toBeInTheDocument();
    expect(within(firstCard).getByText('Mental Wellness Programme')).toBeInTheDocument();
    expect(within(firstCard).getByText('Strong alignment')).toBeInTheDocument();

    // Refresh Recommendations updates status cleanly
    await user.click(screen.getByRole('button', { name: 'Refresh Recommendations' }));
    expect(
      screen.getByText(/Recommendations refreshed from confirmed context/i),
    ).toBeInTheDocument();

    // Filter by category + search + empty state recovery
    await user.selectOptions(
      screen.getByLabelText(/Programme category/i),
      'mental_wellness',
    );
    expect(screen.getByText(/Showing 1 of 6 recommendations/i)).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search recommendations by programme/i);
    await user.type(searchInput, 'zzz-no-match');
    expect(
      screen.getByRole('heading', { name: 'No matching recommendations found' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset all filters' }));
    expect(screen.getByText(/Showing 6 of 6 recommendations/i)).toBeInTheDocument();

    // Open Recommendation Detail Modal for Mental Wellness Programme
    const exploreBtn = screen.getByRole('button', {
      name: /Explore recommendation for Mental Wellness Programme/i,
    });
    await user.click(exploreBtn);

    const recDialog = screen.getByRole('dialog');
    expect(
      within(recDialog).getByRole('heading', { name: 'Mental Wellness Programme' }),
    ).toBeInTheDocument();
    expect(
      within(recDialog).getByText(/Explainable Dimension Scoring/i),
    ).toBeInTheDocument();
    expect(within(recDialog).getByText(/Budget Assessment/i)).toBeInTheDocument();

    // Open nested Phase 6 Catalogue Service Detail Modal from inside Recommendation Detail
    const [inspectSvcBtn] = within(recDialog).getAllByRole('button', {
      name: /Inspect catalogue service/i,
    });
    if (!inspectSvcBtn) {
      throw new Error('Expected inspect catalogue service button.');
    }
    await user.click(inspectSvcBtn);

    const openDialogs = screen.getAllByRole('dialog');
    expect(openDialogs).toHaveLength(2);
    const serviceDialog = openDialogs[1];
    if (!serviceDialog) {
      throw new Error('Expected nested service dialog.');
    }
    expect(
      within(serviceDialog).getByRole('button', { name: 'Back to Recommendation' }),
    ).toBeInTheDocument();

    // Layered Escape closes nested Service modal first, then Recommendation modal
    await user.keyboard('{Escape}');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(exploreBtn).toHaveFocus();

    // Edit Assessment to verify stale invalidation & fresh recomputation!
    await user.click(screen.getByRole('button', { name: 'Back to Needs Analysis' }));
    const [editAssessmentBtn] = screen.getAllByRole('button', {
      name: 'Edit Assessment',
    });
    if (!editAssessmentBtn) {
      throw new Error('Expected Edit Assessment button.');
    }
    await user.click(editAssessmentBtn);

    // Edit Objectives step from Review: uncheck Mental wellbeing, check OPD support
    await user.click(screen.getByRole('button', { name: 'Edit Wellness objectives' }));
    await user.click(screen.getByLabelText('Mental wellbeing'));
    await user.click(screen.getByLabelText('OPD support'));

    // Return to Review & Confirm updated assessment
    await user.click(screen.getByRole('button', { name: 'Save & Return to Review' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Assessment' }));

    // Re-confirm updated Needs Profile (stale previous profile was automatically invalidated)
    await user.click(screen.getByRole('button', { name: 'Analyse Wellness Needs' }));
    await user.click(
      screen.getByRole('button', { name: 'Confirm Wellness Needs Profile' }),
    );

    // Return to Recommendations -> OPD Access Programme should now rank #1!
    await user.click(screen.getByRole('button', { name: 'Browse Wellness Catalogue' }));
    await user.click(screen.getByRole('button', { name: 'Explore Programme Templates' }));
    await user.click(screen.getByRole('button', { name: 'View Recommendations' }));

    const updatedCards = screen.getAllByRole('article');
    const updatedFirst = updatedCards[0];
    if (!updatedFirst) {
      throw new Error('Expected updated top recommendation card.');
    }
    expect(within(updatedFirst).getByText('Rank #1')).toBeInTheDocument();
    expect(within(updatedFirst).getByText('OPD Access Programme')).toBeInTheDocument();
  }, 25_000);
});
