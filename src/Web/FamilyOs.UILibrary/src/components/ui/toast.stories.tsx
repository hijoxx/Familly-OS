import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { toast, Toaster, ToastAction } from './toast';

function Fixture() {
  return (
    <>
      <Toaster />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => toast('Run analyzed', { description: 'Ara-Kara +18' })}
          className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
        >
          Trigger toast
        </button>
        <button
          type="button"
          onClick={() =>
            toast('Ingestion failed', {
              description: 'Warcraft Logs rate limit reached',
              variant: 'error',
              action: (
                <ToastAction
                  altText="Retry"
                  className="rounded-md border border-border px-2 py-1 text-xs"
                >
                  Retry
                </ToastAction>
              ),
            })
          }
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          Error toast
        </button>
      </div>
    </>
  );
}

const meta: Meta<typeof Fixture> = {
  title: 'Organisms/Toast',
  component: Fixture,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Fixture>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Trigger toast'));
    await expect(await within(document.body).findByText('Run analyzed')).toBeInTheDocument();
  },
};
