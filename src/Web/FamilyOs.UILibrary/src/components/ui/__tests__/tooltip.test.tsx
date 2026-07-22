import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../tooltip';

function BasicTooltip() {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>The tip</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe('Tooltip', () => {
  it('hides content by default', () => {
    render(<BasicTooltip />);
    expect(screen.queryByText('The tip')).not.toBeInTheDocument();
  });

  it('shows content when the trigger is hovered', async () => {
    render(<BasicTooltip />);
    await userEvent.hover(screen.getByText('Hover me'));
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });

  it('shows content when the trigger is focused', async () => {
    render(<BasicTooltip />);
    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });
});
