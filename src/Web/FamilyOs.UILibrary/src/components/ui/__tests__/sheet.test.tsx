import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../sheet';

function BasicSheet() {
  return (
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>My sheet</SheetTitle>
          <SheetDescription>The body</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}

describe('Sheet', () => {
  it('is closed by default', () => {
    render(<BasicSheet />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens when the trigger is clicked', async () => {
    render(<BasicSheet />);
    await userEvent.click(screen.getByText('Open'));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('My sheet')).toBeInTheDocument();
  });

  it('renders an accessible close button', async () => {
    render(<BasicSheet />);
    await userEvent.click(screen.getByText('Open'));
    await screen.findByRole('dialog');
    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    render(<BasicSheet />);
    await userEvent.click(screen.getByText('Open'));
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
