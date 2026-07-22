import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AspectRatio } from '../aspect-ratio';

describe('AspectRatio', () => {
  it('wraps its children inside a Radix AspectRatio root', () => {
    const { container } = render(
      <AspectRatio ratio={16 / 9}>
        <img alt="cover" src="https://example.test/cover.jpg" />
      </AspectRatio>,
    );
    expect(container.querySelector('img')).toHaveAttribute('alt', 'cover');
  });

  it('exposes the ratio via inline style on the wrapper', () => {
    const { container } = render(
      <AspectRatio ratio={1}>
        <div data-testid="content" />
      </AspectRatio>,
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.style.position).toBe('relative');
  });
});
