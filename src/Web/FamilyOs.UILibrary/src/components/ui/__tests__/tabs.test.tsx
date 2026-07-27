import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';

function TwoTabs(props: { onValueChange?: (value: string) => void }) {
  return (
    <Tabs defaultValue="one" onValueChange={props.onValueChange}>
      <TabsList>
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
        <TabsTrigger value="disabled" disabled>
          Disabled
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">First panel</TabsContent>
      <TabsContent value="two">Second panel</TabsContent>
      <TabsContent value="disabled">Should not be reached</TabsContent>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('shows the default panel and hides the others', () => {
    render(<TwoTabs />);
    expect(screen.getByText('First panel')).toBeVisible();
    expect(screen.queryByText('Second panel')).not.toBeInTheDocument();
  });

  it('switches the active panel on trigger click', async () => {
    const onValueChange = vi.fn();
    render(<TwoTabs onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Two' }));

    expect(onValueChange).toHaveBeenLastCalledWith('two');
    expect(screen.getByText('Second panel')).toBeVisible();
    expect(screen.queryByText('First panel')).not.toBeInTheDocument();
  });

  it('does not activate a disabled tab', async () => {
    const onValueChange = vi.fn();
    render(<TwoTabs onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Disabled' }));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByText('Should not be reached')).not.toBeInTheDocument();
  });

  it('supports keyboard arrow navigation between triggers', async () => {
    render(<TwoTabs />);
    const first = screen.getByRole('tab', { name: 'One' });
    first.focus();

    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
  });
});
