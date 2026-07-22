import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { useState } from 'react';
import { DateTimePicker } from './date-time-picker';

const meta: Meta<typeof DateTimePicker> = {
  title: 'Molecules/DateTimePicker',
  component: DateTimePicker,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof DateTimePicker>;

export const Empty: Story = {
  args: { placeholder: 'Pick a date' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /pick a date/i })).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: 'Hours' })).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: 'Minutes' })).toBeInTheDocument();
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState<Date | undefined>(new Date(2026, 4, 21, 20, 30));
    return <DateTimePicker {...args} value={value} onValueChange={setValue} />;
  },
};
