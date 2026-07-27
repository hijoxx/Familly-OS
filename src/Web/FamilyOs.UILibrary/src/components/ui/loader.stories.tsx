import type { Meta, StoryObj } from '@storybook/react-vite';
import { Loader } from './loader';

const meta: Meta<typeof Loader> = {
  title: 'Atoms/Loader',
  component: Loader,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Loader>;

export const Default: Story = { args: {} };
