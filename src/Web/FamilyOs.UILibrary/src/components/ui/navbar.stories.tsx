import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { NavItem, Navbar } from './navbar';

const meta: Meta<typeof Navbar> = {
  title: 'Organisms/Navbar',
  component: Navbar,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof Navbar>;

export const Default: Story = {
  render: () => (
    <Navbar brand={<span className="font-bold">FamilyOs</span>} actions={<span>Profile</span>}>
      <NavItem active>Home</NavItem>
      <NavItem>Runs</NavItem>
      <NavItem>Levers</NavItem>
    </Navbar>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('FamilyOs')).toBeInTheDocument();
  },
};
