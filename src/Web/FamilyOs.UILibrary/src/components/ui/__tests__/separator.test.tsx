import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Separator } from '../separator';

describe('Separator', () => {
  it('renders a horizontal decorative separator by default', () => {
    const { container } = render(<Separator />);
    const node = container.firstChild as HTMLElement;
    expect(node.getAttribute('data-orientation')).toBe('horizontal');
  });

  it('honors the orientation prop', () => {
    const { container } = render(<Separator orientation="vertical" />);
    const node = container.firstChild as HTMLElement;
    expect(node.getAttribute('data-orientation')).toBe('vertical');
  });

  it('exposes a semantic role when non-decorative', () => {
    render(<Separator decorative={false} />);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });
});
