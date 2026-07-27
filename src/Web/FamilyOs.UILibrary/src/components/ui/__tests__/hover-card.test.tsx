import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../hover-card';

describe('HoverCard', () => {
  it('hides content by default', () => {
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger>Trigger</HoverCardTrigger>
        <HoverCardContent>Body</HoverCardContent>
      </HoverCard>,
    );
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
  });

  it('shows content when hovered', async () => {
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger>Trigger</HoverCardTrigger>
        <HoverCardContent>Body</HoverCardContent>
      </HoverCard>,
    );
    await userEvent.hover(screen.getByText('Trigger'));
    expect(await screen.findByText('Body')).toBeInTheDocument();
  });
});
