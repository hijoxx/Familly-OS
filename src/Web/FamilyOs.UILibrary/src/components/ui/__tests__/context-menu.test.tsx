import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '../context-menu';

describe('ContextMenu', () => {
  it('opens on right-click of the trigger', async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    expect(screen.queryByText('Copy')).not.toBeInTheDocument();
    await userEvent.pointer({ keys: '[MouseRight]', target: screen.getByText('Area') });
    expect(await screen.findByText('Copy')).toBeInTheDocument();
  });

  it('fires the item callback on selection', async () => {
    const onCopy = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onCopy}>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    await userEvent.pointer({ keys: '[MouseRight]', target: screen.getByText('Area') });
    await userEvent.click(await screen.findByText('Copy'));
    expect(onCopy).toHaveBeenCalledOnce();
  });
});
