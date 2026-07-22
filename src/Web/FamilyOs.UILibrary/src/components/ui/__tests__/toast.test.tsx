import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Toaster, toast } from '../toast';
import { useToast } from '../use-toast';

afterEach(() => {
  const { result, unmount } = renderHook(() => useToast());
  act(() => {
    result.current.dismiss();
  });
  unmount();
});

describe('Radix Toaster', () => {
  it('exposes toast() as a callable function', () => {
    expect(typeof toast).toBe('function');
  });

  it('renders a toast title and description when toast() is called', async () => {
    render(<Toaster />);

    act(() => {
      toast('Run analyzed', { description: 'Ara-Kara +18' });
    });

    expect(await screen.findByText('Run analyzed')).toBeInTheDocument();
    expect(screen.getByText('Ara-Kara +18')).toBeInTheDocument();
  });
});
