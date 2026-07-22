import type { Meta, StoryObj } from '@storybook/react-vite';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { expect, userEvent, within } from 'storybook/test';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import { Input } from './input';

const schema = z.object({ battletag: z.string().min(3, 'At least 3 chars') });

function Fixture() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { battletag: '' },
  });
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(() => {})}
        noValidate
        className="flex flex-col gap-3"
      >
        <FormField
          control={form.control}
          name="battletag"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Battletag</FormLabel>
              <FormControl>
                <Input placeholder="Florian#2147" {...field} />
              </FormControl>
              <FormDescription>Used to import logs.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <button type="submit" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">
          Save
        </button>
      </form>
    </Form>
  );
}

const meta: Meta<typeof Fixture> = {
  title: 'Organisms/Form',
  component: Fixture,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Fixture>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Battletag')).toBeInTheDocument();
    await userEvent.type(canvas.getByPlaceholderText('Florian#2147'), 'ab');
    await userEvent.click(canvas.getByText('Save'));
    await expect(await canvas.findByText('At least 3 chars')).toBeInTheDocument();
  },
};
