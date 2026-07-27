import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, within } from 'storybook/test';
import { Radio, RadioGroup } from './radio';

const meta: Meta<typeof RadioGroup> = {
  title: 'Atoms/Radio',
  component: RadioGroup,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof RadioGroup>;

function ControlledRoleGroup() {
  const [value, setValue] = useState('dps');
  return (
    <RadioGroup name="role" value={value} onChange={setValue}>
      <Radio value="tank" label="Tank" />
      <Radio value="healer" label="Healer" />
      <Radio value="dps" label="DPS" />
    </RadioGroup>
  );
}

export const Default: Story = {
  render: () => <ControlledRoleGroup />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText('DPS')).toBeChecked();
  },
};
