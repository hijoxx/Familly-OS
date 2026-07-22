import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DashboardLayoutBlock } from '../dashboard-layout-block';
import type { SidebarSection } from '../../ui/sidebar';

const sections: SidebarSection[] = [
  {
    title: 'Coaching',
    items: [
      { id: 'home', label: 'Home', icon: <span data-testid="icon-home" /> },
      { id: 'levers', label: 'Levers', icon: <span data-testid="icon-levers" /> },
    ],
  },
];

describe('DashboardLayoutBlock', () => {
  it('renders children and nav items', () => {
    render(
      <DashboardLayoutBlock sections={sections} sidebarCta={false}>
        <p>Dashboard content</p>
      </DashboardLayoutBlock>,
    );

    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Levers')).toBeInTheDocument();
  });

  it('renders breadcrumbs and header actions', () => {
    render(
      <DashboardLayoutBlock
        sections={sections}
        sidebarCta={false}
        crumbs={[{ label: 'Home' }, { label: 'Runs' }]}
        headerActions={<button type="button">Refresh</button>}
      >
        <div>body</div>
      </DashboardLayoutBlock>,
    );

    expect(screen.getByText('Runs')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
  });

  it('renders the toolbar slot when provided', () => {
    render(
      <DashboardLayoutBlock
        sections={sections}
        sidebarCta={false}
        toolbar={<div>Filters here</div>}
      >
        <div>body</div>
      </DashboardLayoutBlock>,
    );

    expect(screen.getByText('Filters here')).toBeInTheDocument();
  });

  it('merges a custom className on the root', () => {
    const { container } = render(
      <DashboardLayoutBlock sections={sections} sidebarCta={false} className="custom-dash">
        <div>x</div>
      </DashboardLayoutBlock>,
    );
    expect(container.firstChild).toHaveClass('custom-dash');
  });
});
