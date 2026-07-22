import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DesktopAppCta } from '../desktop-app-cta';

describe('DesktopAppCta', () => {
  it('renders the default title and description', () => {
    render(<DesktopAppCta />);
    expect(screen.getByText('Get the desktop app')).toBeInTheDocument();
    expect(
      screen.getByText('Sync your combat logs automatically — no copy-paste.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument();
  });

  it('overrides the copy from props', () => {
    render(
      <DesktopAppCta
        title="Try Pro"
        description="Unlock cohorts"
        primaryLabel="Upgrade"
      />,
    );
    expect(screen.getByText('Try Pro')).toBeInTheDocument();
    expect(screen.getByText('Unlock cohorts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Upgrade' })).toBeInTheDocument();
  });

  it('fires onPrimaryClick when the primary button is clicked', async () => {
    const onPrimaryClick = vi.fn();
    render(<DesktopAppCta onPrimaryClick={onPrimaryClick} />);

    await userEvent.click(screen.getByRole('button', { name: 'Download' }));

    expect(onPrimaryClick).toHaveBeenCalledOnce();
  });

  it('renders a primary link when primaryHref is provided', () => {
    render(<DesktopAppCta primaryHref="https://wow.example/download" />);
    const link = screen.getByRole('link', { name: 'Download' });
    expect(link).toHaveAttribute('href', 'https://wow.example/download');
  });

  it('fires onDismiss when the dismiss button is clicked', async () => {
    const onDismiss = vi.fn();
    render(<DesktopAppCta onDismiss={onDismiss} />);

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
