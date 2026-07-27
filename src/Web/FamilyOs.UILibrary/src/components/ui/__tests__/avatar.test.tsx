import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar, AvatarFallback, AvatarImage, AvatarRoot } from '../avatar';

describe('Avatar', () => {
  it('renders initials from the name', async () => {
    render(<Avatar name="Jane Doe" />);
    // Radix Avatar.Fallback resolves loadingStatus on the next microtask.
    expect(await screen.findByText('JD')).toBeInTheDocument();
  });

  it('uses the name as the host title for accessibility / tooltip', () => {
    const { container } = render(<Avatar name="Jane Doe" />);
    expect(container.firstChild).toHaveAttribute('title', 'Jane Doe');
  });

  it('applies the requested size class', () => {
    const { container } = render(<Avatar name="Jane Doe" size="xl" />);
    expect(container.firstChild).toHaveClass('size-16');
  });

  it('merges a custom className with the variant classes', () => {
    const { container } = render(<Avatar name="Jane Doe" className="custom-class" />);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('custom-class');
    expect(el.className).toMatch(/rounded-full/);
  });

  it('exposes the shadcn primitive trio for advanced composition', async () => {
    render(
      <AvatarRoot>
        <AvatarImage src="https://example.com/a.png" alt="Jane Doe" />
        <AvatarFallback>JD</AvatarFallback>
      </AvatarRoot>,
    );
    // Radix renders the fallback while the image loads (jsdom never resolves
    // the load) — the composition contract is what we verify.
    expect(await screen.findByText('JD')).toBeInTheDocument();
  });
});
