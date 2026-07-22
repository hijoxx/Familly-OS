import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SidebarLayoutBlock } from '../sidebar-layout-block';
import type { SidebarSection } from '../../ui/sidebar';

const sections: SidebarSection[] = [
  {
    title: 'Main',
    items: [
      { id: 'dash', label: 'Dashboard', icon: <span data-testid="icon-dash" /> },
      { id: 'runs', label: 'Runs', icon: <span data-testid="icon-runs" /> },
    ],
  },
];

describe('SidebarLayoutBlock', () => {
  it('renders children inside the main area', () => {
    render(
      <SidebarLayoutBlock sections={sections}>
        <p>Main content here</p>
      </SidebarLayoutBlock>,
    );

    expect(screen.getByText('Main content here')).toBeInTheDocument();
  });

  it('renders the nav items from the sections', () => {
    render(
      <SidebarLayoutBlock sections={sections}>
        <div>x</div>
      </SidebarLayoutBlock>,
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Runs')).toBeInTheDocument();
    expect(screen.getByText('Main')).toBeInTheDocument();
  });

  it('renders the header slot when provided', () => {
    render(
      <SidebarLayoutBlock sections={sections} header={<div>Top bar</div>}>
        <div>body</div>
      </SidebarLayoutBlock>,
    );

    expect(screen.getByText('Top bar')).toBeInTheDocument();
  });

  it('merges a custom className on the root', () => {
    const { container } = render(
      <SidebarLayoutBlock sections={sections} className="custom-layout">
        <div>x</div>
      </SidebarLayoutBlock>,
    );
    expect(container.firstChild).toHaveClass('custom-layout');
  });
});
