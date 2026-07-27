import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DatePicker } from './date-picker';

const meta: Meta<typeof DatePicker> = {
  title: 'Molecules/DatePicker',
  component: DatePicker,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof DatePicker>;

export const Empty: Story = {
  args: { placeholder: 'Pick a date' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /pick a date/i })).toBeInTheDocument();
  },
};

export const WithValue: Story = {
  args: { value: new Date(2026, 4, 21) },
};
