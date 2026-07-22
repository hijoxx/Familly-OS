import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Input } from './input';

const meta: Meta<typeof Input> = {
  title: 'Atoms/Input',
  component: Input,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: { label: 'Email', placeholder: 'you@example.com', fullWidth: true, className: 'w-72' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByPlaceholderText('you@example.com'), 'hello');
    await expect(canvas.getByPlaceholderText('you@example.com')).toHaveValue('hello');
  },
};

export const Required: Story = {
  args: { label: 'Battletag', placeholder: 'Florian#2147', required: true, className: 'w-72' },
};

export const WithHint: Story = {
  args: { label: 'Realm', placeholder: 'Hyjal-EU', hint: 'Server-realm slug as used by Blizzard.', className: 'w-72' },
};

export const WithError: Story = {
  args: { label: 'Email', defaultValue: 'invalid', error: 'Email format is invalid', className: 'w-72' },
};

export const Disabled: Story = {
  args: { label: 'Disabled', value: 'read-only', disabled: true, className: 'w-72' },
};

export const Password: Story = {
  args: { label: 'Password', type: 'password', className: 'w-72' },
};

export const Catalogue: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3 p-4">
      <Input label="Default" placeholder="Default" />
      <Input label="Required" required placeholder="Required" />
      <Input label="With hint" hint="Hint text" placeholder="…" />
      <Input label="Error" error="Something went wrong" defaultValue="x" />
      <Input label="Disabled" disabled value="locked" />
    </div>
  ),
};
