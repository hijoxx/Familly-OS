import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputGroup } from './input-group';
import { Input } from './input';

const meta: Meta<typeof InputGroup> = {
  title: 'Atoms/InputGroup',
  component: InputGroup,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof InputGroup>;

export const WithPrefix: Story = {
  render: () => (
    <InputGroup leftAddon="https://">
      <Input placeholder="domain.com" />
    </InputGroup>
  ),
};
