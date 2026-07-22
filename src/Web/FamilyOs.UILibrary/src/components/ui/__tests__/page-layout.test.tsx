import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageLayout } from '../page-layout';

describe('PageLayout', () => {
  it('renders its children', () => {
    render(
      <PageLayout>
        <p>Body content</p>
      </PageLayout>,
    );
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('renders title and subtitle in the header', () => {
    render(
      <PageLayout title="Dashboard" subtitle="Overview">
        <p>x</p>
      </PageLayout>,
    );
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Overview')).toBeInTheDocument();
  });

  it('renders header actions and sidebar when provided', () => {
    render(
      <PageLayout
        title="Page"
        headerActions={<button>Action</button>}
        sidebar={<nav>Nav</nav>}
      >
        <p>x</p>
      </PageLayout>,
    );
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
    expect(screen.getByText('Nav')).toBeInTheDocument();
  });

  it('reverses layout when sidebarPosition is right', () => {
    const { container } = render(
      <PageLayout sidebar={<nav>Nav</nav>} sidebarPosition="right">
        <p>x</p>
      </PageLayout>,
    );
    expect(container.firstChild).toHaveClass('flex-row-reverse');
  });

  it('hides sidebar when showSidebar is false', () => {
    render(
      <PageLayout sidebar={<nav>Nav</nav>} showSidebar={false}>
        <p>x</p>
      </PageLayout>,
    );
    expect(screen.queryByText('Nav')).not.toBeInTheDocument();
  });
});
