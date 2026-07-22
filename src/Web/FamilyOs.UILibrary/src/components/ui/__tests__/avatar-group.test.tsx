import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../avatar';
import { AvatarGroup } from '../avatar-group';

describe('AvatarGroup', () => {
  it('renders all children when no max is set', async () => {
    render(
      <AvatarGroup>
        <Avatar name="Alice Smith" />
        <Avatar name="Bob Jones" />
        <Avatar name="Carol Lee" />
      </AvatarGroup>,
    );

    expect(await screen.findByText('AS')).toBeInTheDocument();
    expect(screen.getByText('BJ')).toBeInTheDocument();
    expect(screen.getByText('CL')).toBeInTheDocument();
  });

  it('caps visible avatars at max and shows a +N overflow indicator', async () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="Alice Smith" />
        <Avatar name="Bob Jones" />
        <Avatar name="Carol Lee" />
        <Avatar name="Dan Brown" />
      </AvatarGroup>,
    );

    expect(await screen.findByText('AS')).toBeInTheDocument();
    expect(screen.getByText('BJ')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('CL')).not.toBeInTheDocument());
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('exposes a group role and merges className', () => {
    render(
      <AvatarGroup className="custom-class">
        <Avatar name="Alice Smith" />
      </AvatarGroup>,
    );

    const group = screen.getByRole('group');
    expect(group).toHaveClass('custom-class');
    expect(group.className).toMatch(/-space-x-2/);
  });

  it('applies a custom spacing class', () => {
    render(
      <AvatarGroup spacing="-space-x-4">
        <Avatar name="Alice Smith" />
      </AvatarGroup>,
    );

    expect(screen.getByRole('group')).toHaveClass('-space-x-4');
  });
});
