import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

describe('App shell and navigation', () => {
  it('renders Wellness Bazaar landmarks, skip link, and primary navigation', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main-content',
    );

    const primaryNav = screen.getByRole('navigation', { name: 'Primary' });
    expect(
      within(primaryNav).getByRole('link', { name: 'How It Works' }),
    ).toHaveAttribute('href', '#how-it-works');
    expect(
      within(primaryNav).getByRole('link', { name: 'Why Wellness Bazaar' }),
    ).toHaveAttribute('href', '#why-wellness-bazaar');
    expect(
      within(primaryNav).getByRole('button', { name: 'Start Curating' }),
    ).toBeInTheDocument();
  });

  it('toggles mobile navigation cleanly via button click and Escape key', async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggleButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile primary' });
    expect(mobileNav).toBeInTheDocument();
    expect(
      within(mobileNav).getByRole('link', { name: 'How It Works' }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveFocus();
    expect(
      screen.queryByRole('navigation', { name: 'Mobile primary' }),
    ).not.toBeInTheDocument();
  });

  it('enters the curator workspace from mobile navigation and returns to welcome view', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile primary' });

    await user.click(within(mobileNav).getByRole('button', { name: 'Start Curating' }));

    expect(
      screen.queryByRole('navigation', { name: 'Mobile primary' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Bazaar Curator' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back to Welcome' }));
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Wellness programmes that fit your workforce.',
      }),
    ).toBeInTheDocument();
  });
});
