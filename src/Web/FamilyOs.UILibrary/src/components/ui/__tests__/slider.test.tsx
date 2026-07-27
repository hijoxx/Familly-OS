import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Slider } from '../slider';

describe('Slider', () => {
  it('exposes a slider role with the initial value', () => {
    render(<Slider defaultValue={[30]} max={100} step={1} aria-label="volume" />);
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('aria-valuenow', '30');
  });

  it('honors min and max bounds via aria-valuemin / aria-valuemax', () => {
    render(<Slider defaultValue={[5]} min={0} max={10} step={1} aria-label="x" />);
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '10');
  });
});
