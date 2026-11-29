import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

function getSectionById(id: string): HTMLElement {
  const section = document.getElementById(id);
  if (!section) {
    throw new Error(`Expected section #${id} to be present in document.`);
  }
  return section;
}

describe('Phase 1 Welcome Experience', () => {
  it('renders the hero section with brand identity, headline, tagline, and primary CTAs', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Wellness programmes that fit your workforce.',
      }),
    ).toBeInTheDocument();

    const hero = getSectionById('hero');
    expect(within(hero).getByText('Wellness Bazaar')).toBeInTheDocument();
    expect(
      within(hero).getByText(
        'Curate a healthier workforce. Build a wellness programme that fits.',
      ),
    ).toBeInTheDocument();
    expect(
      within(hero).getByRole('button', { name: 'Start Curating' }),
    ).toBeInTheDocument();
    expect(
      within(hero).getByRole('link', { name: 'Explore How It Works' }),
    ).toHaveAttribute('href', '#how-it-works');
  });

  it('displays all seven How It Works journey steps in order without duplicate lists', () => {
    render(<App />);

    const howItWorksSection = getSectionById('how-it-works');
    const expectedSteps = [
      'Converse',
      'Assess',
      'Analyse',
      'Curate',
      'Compare',
      'Customise',
      'Quote',
    ];

    const stepHeadings = within(howItWorksSection).getAllByRole('heading', {
      level: 3,
    });
    expect(stepHeadings.map((el) => el.textContent)).toEqual(expectedSteps);
    expect(within(howItWorksSection).getAllByRole('list')).toHaveLength(1);
  });

  it('renders the Why Wellness Bazaar value proposition section', () => {
    render(<App />);

    const valueSection = getSectionById('why-wellness-bazaar');
    expect(
      within(valueSection).getByRole('heading', {
        level: 2,
        name: 'Built for clear, workforce-aligned benefits decisions',
      }),
    ).toBeInTheDocument();
    expect(within(valueSection).getAllByRole('heading', { level: 3 })).toHaveLength(6);
  });

  it('transitions from hero Start Curating into the Curator Workspace and allows returning via header nav', async () => {
    const user = userEvent.setup();
    render(<App />);

    const hero = getSectionById('hero');
    await user.click(within(hero).getByRole('button', { name: 'Start Curating' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Bazaar Curator' }),
    ).toBeInTheDocument();

    const primaryNav = screen.getByRole('navigation', { name: 'Primary' });
    await user.click(within(primaryNav).getByRole('link', { name: 'How It Works' }));

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Wellness programmes that fit your workforce.',
      }),
    ).toBeInTheDocument();
  });
});
