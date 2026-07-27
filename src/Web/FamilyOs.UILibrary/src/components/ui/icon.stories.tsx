import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from './icon';

const meta: Meta<typeof Icon> = {
  title: 'Atoms/Icon',
  component: Icon,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Icon>;

export const Sword: Story = { args: { name: 'log-in' } };
export const Large: Story = { args: { name: 'log-in', size: 'lg' } };
