import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { Button } from './button';
import { Icon } from './icon';

const variants = ['primary', 'secondary', 'outline', 'ghost', 'pill'] as const;
const sizes = ['sm', 'md', 'lg'] as const;

const meta: Meta<typeof Button> = {
  title: 'Atoms/Button',
  component: Button,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { children: 'Primary', variant: 'primary' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));
  },
};

export const Secondary: Story = { args: { children: 'Secondary', variant: 'secondary' } };
export const Outline: Story = { args: { children: 'Outline', variant: 'outline' } };
export const Ghost: Story = { args: { children: 'Ghost', variant: 'ghost' } };
export const Pill: Story = { args: { children: 'Pill', variant: 'pill' } };

export const Small: Story = { args: { children: 'Small', size: 'sm' } };
export const Medium: Story = { args: { children: 'Medium', size: 'md' } };
export const Large: Story = { args: { children: 'Large', size: 'lg' } };

export const Loading: Story = { args: { children: 'Saving…', isLoading: true } };
export const Disabled: Story = { args: { children: 'Disabled', disabled: true } };

export const WithIcon: Story = {
  args: { children: <><Icon name="log-in" /> Sign in</>, variant: 'primary' },
};

export const Catalogue: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-3 p-4">
      {variants.map((v) =>
        sizes.map((s) => (
          <Button key={`${v}-${s}`} variant={v} size={s}>{v}/{s}</Button>
        )),
      )}
    </div>
  ),
};
