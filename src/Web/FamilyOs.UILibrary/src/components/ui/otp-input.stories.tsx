import type { Meta, StoryObj } from '@storybook/react-vite';
import { OtpInput } from './otp-input';

const meta: Meta<typeof OtpInput> = {
  title: 'Atoms/OtpInput',
  component: OtpInput,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof OtpInput>;

export const SixDigits: Story = { args: { length: 6, type: 'number' } };
