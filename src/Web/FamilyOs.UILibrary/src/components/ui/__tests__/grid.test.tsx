import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Grid } from '../grid';

describe('Grid', () => {
  it('renders its children', () => {
    render(
      <Grid>
        <span>Item A</span>
        <span>Item B</span>
      </Grid>,
    );
    expect(screen.getByText('Item A')).toBeInTheDocument();
    expect(screen.getByText('Item B')).toBeInTheDocument();
  });

  it('applies the grid class and the requested column class', () => {
    const { container } = render(
      <Grid columns={3}>
        <span>x</span>
      </Grid>,
    );
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('grid');
    expect(el).toHaveClass('lg:grid-cols-3');
  });

  it('applies the requested gap class', () => {
    const { container } = render(
      <Grid gap="xl">
        <span>x</span>
      </Grid>,
    );
    expect(container.firstChild).toHaveClass('gap-8');
  });

  it('merges a custom className', () => {
    const { container } = render(
      <Grid className="custom-class">
        <span>x</span>
      </Grid>,
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('Grid.Item applies colSpan class', () => {
    render(
      <Grid columns={12}>
        <Grid.Item colSpan={6}>
          <span>Half</span>
        </Grid.Item>
      </Grid>,
    );
    expect(screen.getByText('Half').parentElement).toHaveClass('col-span-6');
  });
});
