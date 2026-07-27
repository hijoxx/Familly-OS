import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../alert-dialog';

function Fixture({ onConfirm }: { onConfirm?: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger>Open</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete item?</AlertDialogTitle>
          <AlertDialogDescription>Cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Confirm</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

describe('AlertDialog', () => {
  it('is hidden until the trigger is clicked', async () => {
    render(<Fixture />);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('Open'));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('renders title and description for assistive tech', async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Delete item?')).toBeInTheDocument();
    expect(screen.getByText('Cannot be undone.')).toBeInTheDocument();
  });

  it('fires the action callback when Confirm is pressed', async () => {
    const onConfirm = vi.fn();
    render(<Fixture onConfirm={onConfirm} />);
    await userEvent.click(screen.getByText('Open'));
    await userEvent.click(screen.getByText('Confirm'));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('closes when Cancel is pressed', async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByText('Open'));
    await userEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
