import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Tag } from './tag';
import { Icon } from './icon';

const meta: Meta<typeof Tag> = {
  title: 'Atoms/Tag',
  component: Tag,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: 'select', options: ['default', 'primary', 'success', 'warning', 'error', 'info'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};
export default meta;
type Story = StoryObj<typeof Tag>;

export const Default: Story = {
  args: { children: 'Tag', variant: 'default' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Tag')).toBeInTheDocument();
  },
};

export const Primary: Story = { args: { children: 'Prioritaire', variant: 'primary' } };
export const Success: Story = { args: { children: 'Timed', variant: 'success' } };
export const Warning: Story = { args: { children: 'Late', variant: 'warning' } };
export const Error: Story = { args: { children: 'Wiped', variant: 'error' } };
export const Info: Story = { args: { children: 'New', variant: 'info' } };

export const Removable: Story = {
  args: { children: 'Default', variant: 'success', removable: true, onRemove: () => undefined },
};

export const WithIcon: Story = {
  args: { children: 'Foyer', variant: 'primary', icon: <Icon name="log-in" /> },
};

export const Catalogue: Story = {
  render: () => (
    <div className="flex flex-col gap-3 p-4">
      {(['default', 'primary', 'success', 'warning', 'error', 'info'] as const).map((v) => (
        <div key={v} className="flex items-center gap-2">
          {(['sm', 'md', 'lg'] as const).map((s) => (
            <Tag key={s} variant={v} size={s}>{v}/{s}</Tag>
          ))}
        </div>
      ))}
    </div>
  ),
};
