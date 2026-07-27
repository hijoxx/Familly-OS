import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '../menubar';

describe('Menubar', () => {
  it('opens a menu when its trigger is clicked', async () => {
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
            <MenubarItem>Open</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );
    expect(screen.queryByText('New')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('File'));
    expect(await screen.findByText('New')).toBeInTheDocument();
  });

  it('fires the item callback on selection', async () => {
    const onNew = vi.fn();
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onSelect={onNew}>New</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );
    await userEvent.click(screen.getByText('File'));
    await userEvent.click(await screen.findByText('New'));
    expect(onNew).toHaveBeenCalledOnce();
  });
});
