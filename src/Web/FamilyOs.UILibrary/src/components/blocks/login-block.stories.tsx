import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { LoginBlock } from './login-block';

const meta: Meta<typeof LoginBlock> = {
  title: 'Blocks/LoginBlock',
  component: LoginBlock,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof LoginBlock>;

export const Basic: Story = {
  args: {
    brand: <span className="text-lg font-bold">FamilyOs</span>,
    title: 'Welcome back',
    description: 'Sign in to access your planning dashboard.',
    footer: <>Don&apos;t have an account? <a className="underline" href="#">Sign up</a></>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Welcome back')).toBeInTheDocument();
    await expect(canvas.getByPlaceholderText('you@example.com')).toBeInTheDocument();
  },
};

export const WithBattleNetOAuth: Story = {
  args: {
    brand: <span className="text-lg font-bold">FamilyOs</span>,
    title: 'Sign in',
    description: 'Use your Battle.net account.',
    oauthProviders: [
      { id: 'bnet', label: 'Continue with Battle.net' },
      { id: 'google', label: 'Continue with Google' },
    ],
    showRememberMe: true,
    footer: <>By signing in, you accept the Terms.</>,
  },
};

export const Loading: Story = {
  args: { title: 'Signing you in…', loading: true, submitLabel: 'Please wait' },
};
