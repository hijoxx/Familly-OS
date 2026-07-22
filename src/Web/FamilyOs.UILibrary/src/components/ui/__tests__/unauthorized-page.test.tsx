import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UnauthorizedPage } from '../unauthorized-page';

describe('UnauthorizedPage', () => {
  it('renders the title as an h1 with aria-labelledby', () => {
    render(<UnauthorizedPage kind={401} title="Sign in required" />);
    const heading = screen.getByRole('heading', { level: 1, name: 'Sign in required' });
    expect(heading).toBeInTheDocument();
    expect(heading.id).toBe('unauthorized-title');
  });

  it('exposes role="alert" for assistive tech', () => {
    render(<UnauthorizedPage kind={403} title="Forbidden" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('shows the kind code (401 / 403)', () => {
    render(<UnauthorizedPage kind={403} title="Forbidden" />);
    expect(screen.getByText('403')).toBeInTheDocument();
  });

  it('renders description and context paragraphs when provided', () => {
    render(
      <UnauthorizedPage
        kind={401}
        title="Sign in required"
        description="You must be signed in to view this page."
        context="Run /coaching protected"
      />,
    );
    expect(screen.getByText(/must be signed in/i)).toBeInTheDocument();
    expect(screen.getByText(/run \/coaching protected/i)).toBeInTheDocument();
  });

  it('renders primary and secondary action slots', () => {
    render(
      <UnauthorizedPage
        kind={401}
        title="Sign in required"
        primaryAction={<button type="button">Sign in</button>}
        secondaryAction={<button type="button">Go home</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go home' })).toBeInTheDocument();
  });
});
