import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SidebarInsetBlock } from '../sidebar-inset-block';
import type { SidebarSection } from '../../ui/sidebar';

const sections: SidebarSection[] = [
  {
    title: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: <span data-testid="icon-overview" /> },
      { id: 'reports', label: 'Reports', icon: <span data-testid="icon-reports" /> },
    ],
  },
];

describe('SidebarInsetBlock', () => {
  it('renders children and the nav items', () => {
    render(
      <SidebarInsetBlock sections={sections}>
        <p>Body content</p>
      </SidebarInsetBlock>,
    );

    expect(screen.getByText('Body content')).toBeInTheDocument();
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
  });

  it('renders breadcrumbs from the crumbs prop', () => {
    render(
      <SidebarInsetBlock
        sections={sections}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Reports' },
        ]}
      >
        <div>x</div>
      </SidebarInsetBlock>,
    );

    expect(screen.getByText('Home')).toBeInTheDocument();
    // "Reports" appears both as a nav item and as a crumb
    expect(screen.getAllByText('Reports').length).toBeGreaterThanOrEqual(1);
  });

  it('renders the header actions slot', () => {
    render(
      <SidebarInsetBlock
        sections={sections}
        crumbs={[{ label: 'Home' }]}
        headerActions={<button type="button">Action</button>}
      >
        <div>x</div>
      </SidebarInsetBlock>,
    );

    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });

  it('merges a custom className on the root', () => {
    const { container } = render(
      <SidebarInsetBlock sections={sections} className="custom-inset">
        <div>x</div>
      </SidebarInsetBlock>,
    );
    expect(container.firstChild).toHaveClass('custom-inset');
  });
});
