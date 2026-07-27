import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../app-shell';

describe('AppShell', () => {
  it('renders header, main content, and an optional footer', () => {
    render(
      <AppShell
        header={<header>Top bar</header>}
        footer={<div>Bottom bar</div>}
      >
        <p>Page body</p>
      </AppShell>,
    );
    expect(screen.getByText('Top bar')).toBeInTheDocument();
    expect(screen.getByText('Page body')).toBeInTheDocument();
    expect(screen.getByText('Bottom bar')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('renders the subHeader when provided', () => {
    render(
      <AppShell header={<div>H</div>} subHeader={<div>Tabs</div>}>
        <p>body</p>
      </AppShell>,
    );
    expect(screen.getByText('Tabs')).toBeInTheDocument();
  });

  it('renders a skip-to-content link pointing at the main region', () => {
    render(
      <AppShell header={<div>H</div>} skipLinkLabel="Aller au contenu">
        <p>body</p>
      </AppShell>,
    );
    const link = screen.getByRole('link', { name: 'Aller au contenu' });
    const target = link.getAttribute('href') ?? '';
    expect(target.startsWith('#')).toBe(true);
    expect(screen.getByRole('main').id).toBe(target.slice(1));
  });

  it('merges a custom className on the shell root', () => {
    const { container } = render(
      <AppShell header={<div>H</div>} className="custom-shell">
        <p>body</p>
      </AppShell>,
    );
    expect(container.firstElementChild).toHaveClass('custom-shell');
  });
});
