import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';

describe('Popover', () => {
  it('hides content by default', () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    );
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
  });

  it('shows content when the trigger is clicked', async () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByText('Open'));
    expect(await screen.findByText('Body')).toBeInTheDocument();
  });

  it('exposes aria-expanded on the trigger', async () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByText('Open');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes on Escape', async () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByText('Open'));
    await screen.findByText('Body');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
  });
});
