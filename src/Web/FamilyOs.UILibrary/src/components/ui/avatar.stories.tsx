import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Avatar } from './avatar';

const meta: Meta<typeof Avatar> = {
  title: 'Atoms/Avatar',
  component: Avatar,
  parameters: { layout: 'centered' },
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
  },
};
export default meta;
type Story = StoryObj<typeof Avatar>;

export const WithInitials: Story = {
  args: { name: 'Florian Leroy', size: 'md' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('FL')).toBeInTheDocument();
  },
};

export const WithImage: Story = {
  args: { name: 'Florian', src: 'https://i.pravatar.cc/150?img=12', size: 'md' },
};

export const Xs: Story = { args: { name: 'AB', size: 'xs' } };
export const Sm: Story = { args: { name: 'AB', size: 'sm' } };
export const Md: Story = { args: { name: 'AB', size: 'md' } };
export const Lg: Story = { args: { name: 'AB', size: 'lg' } };
export const Xl: Story = { args: { name: 'AB', size: 'xl' } };

export const Catalogue: Story = {
  render: () => (
    <div className="flex items-end gap-3 p-4">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => (
        <Avatar key={s} name="Florian Leroy" size={s} />
      ))}
    </div>
  ),
};
