import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AvatarGroup } from './avatar-group';
import { Avatar } from './avatar';

const meta: Meta<typeof AvatarGroup> = {
  title: 'Molecules/AvatarGroup',
  component: AvatarGroup,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof AvatarGroup>;

export const FiveStacked: Story = {
  render: () => (
    <AvatarGroup>
      <Avatar name="Florian" size="md" />
      <Avatar name="Maria" size="md" />
      <Avatar name="Loïc" size="md" />
      <Avatar name="Sam" size="md" />
      <Avatar name="Aya" size="md" />
    </AvatarGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(/^[A-Z]/i).length).toBeGreaterThanOrEqual(2);
  },
};

export const WithOverflow: Story = {
  render: () => (
    <AvatarGroup max={3}>
      <Avatar name="A B" size="md" />
      <Avatar name="C D" size="md" />
      <Avatar name="E F" size="md" />
      <Avatar name="G H" size="md" />
      <Avatar name="I J" size="md" />
    </AvatarGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+2')).toBeInTheDocument();
  },
};
