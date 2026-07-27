import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollArea } from '../scroll-area';

describe('ScrollArea', () => {
  it('renders its children inside the viewport', () => {
    render(
      <ScrollArea className="h-32">
        <p data-testid="body">Lots of content here.</p>
      </ScrollArea>,
    );
    expect(screen.getByTestId('body')).toHaveTextContent('Lots of content here.');
  });

  it('forwards the className to the root', () => {
    const { container } = render(
      <ScrollArea className="custom-area h-32">
        <p>x</p>
      </ScrollArea>,
    );
    expect(container.firstChild).toHaveClass('custom-area');
  });
});
