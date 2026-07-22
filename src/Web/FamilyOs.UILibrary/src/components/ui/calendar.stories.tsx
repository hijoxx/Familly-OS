import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Calendar } from './calendar';

const meta: Meta<typeof Calendar> = {
  title: 'Organisms/Calendar',
  component: Calendar,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Calendar>;

export const Single: Story = {
  render: () => <Calendar mode="single" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('grid')).toBeInTheDocument();
  },
};

export const Multiple: Story = {
  render: () => <Calendar mode="multiple" />,
};

export const Range: Story = {
  render: () => <Calendar mode="range" />,
};

export const WithDisabled: Story = {
  render: () => (
    <Calendar
      mode="single"
      disabled={[{ before: new Date(2026, 4, 10) }, { after: new Date(2026, 4, 25) }]}
    />
  ),
};

export const TwoMonths: Story = {
  render: () => <Calendar mode="range" numberOfMonths={2} />,
};
