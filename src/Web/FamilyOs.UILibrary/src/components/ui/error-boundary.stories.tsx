import type { Meta, StoryObj } from '@storybook/react';
import { ErrorBoundary } from './error-boundary';

const meta = {
  title: 'Templates/ErrorBoundary',
  component: ErrorBoundary,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ErrorBoundary>;

export default meta;
type Story = StoryObj<typeof meta>;

const Boom = () => {
  throw new Error('Synthetic render failure for Storybook');
};

export const HealthyChild: Story = {
  args: {
    children: (
      <div className="rounded-md border border-border bg-card p-6 text-sm">
        Everything is fine.
      </div>
    ),
  },
};

export const FallbackUI: Story = {
  args: {
    children: <Boom />,
  },
};

export const CustomFallback: Story = {
  args: {
    fallback: (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
        Custom fallback rendered by the consumer.
      </div>
    ),
    children: <Boom />,
  },
};
