import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Alert } from './alert';

const meta: Meta<typeof Alert> = {
  title: 'Molecules/Alert',
  component: Alert,
  args: {
    title: 'Heads up',
    children: 'Your run has been uploaded successfully.',
  },
};
export default meta;

type Story = StoryObj<typeof Alert>;

export const Info: Story = { args: { variant: 'info' } };
export const Success: Story = { args: { variant: 'success' } };
export const Warning: Story = { args: { variant: 'warning' } };
export const Error: Story = { args: { variant: 'error' } };

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert variant="info" title="Info">Calm informational tone.</Alert>
      <Alert variant="success" title="Success">Run uploaded.</Alert>
      <Alert variant="warning" title="Warning">Network is slow.</Alert>
      <Alert variant="error" title="Error">Upload failed.</Alert>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText('Calm informational tone.')).toBeInTheDocument();
    await expect(c.getByText('Run uploaded.')).toBeInTheDocument();
    await expect(c.getByText('Network is slow.')).toBeInTheDocument();
    await expect(c.getByText('Upload failed.')).toBeInTheDocument();
  },
};

const DismissibleHarness = (props: { onDismiss: () => void }) => {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <Alert
      variant="info"
      title="Dismissible"
      dismissible
      onDismiss={() => {
        setVisible(false);
        props.onDismiss();
      }}
    >
      Click the × to dismiss.
    </Alert>
  );
};

export const Dismissible: Story = {
  args: { onDismiss: fn() },
  render: (args) => <DismissibleHarness onDismiss={args.onDismiss as () => void} />,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const dismissButton = c.getByRole('button', { name: 'Dismiss' });
    await userEvent.click(dismissButton);

    await expect(args.onDismiss).toHaveBeenCalledOnce();
    await expect(c.queryByText('Click the × to dismiss.')).not.toBeInTheDocument();
  },
};
