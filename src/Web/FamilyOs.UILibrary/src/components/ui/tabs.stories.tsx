import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Organisms/Tabs',
  component: Tabs,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="runs" className="w-72">
      <TabsList>
        <TabsTrigger value="runs">Runs</TabsTrigger>
        <TabsTrigger value="levers">Levers</TabsTrigger>
      </TabsList>
      <TabsContent value="runs">Runs view</TabsContent>
      <TabsContent value="levers">Levers view</TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Runs view')).toBeInTheDocument();
    await userEvent.click(canvas.getByText('Levers'));
    await expect(canvas.getByText('Levers view')).toBeInTheDocument();
  },
};
