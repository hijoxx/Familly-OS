import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../command';

describe('Command', () => {
  it('renders the full list initially', () => {
    render(
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>No results</CommandEmpty>
          <CommandGroup>
            <CommandItem>Alpha</CommandItem>
            <CommandItem>Beta</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  it('filters items based on user input', async () => {
    render(
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>No results</CommandEmpty>
          <CommandGroup>
            <CommandItem value="Alpha">Alpha</CommandItem>
            <CommandItem value="Beta">Beta</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    await userEvent.type(screen.getByPlaceholderText('Search'), 'Alp');
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();
  });

  it('invokes onSelect when an item is chosen', async () => {
    const onSelect = vi.fn();
    render(
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandGroup>
            <CommandItem value="alpha" onSelect={onSelect}>
              Alpha
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    await userEvent.click(screen.getByText('Alpha'));
    expect(onSelect).toHaveBeenCalledWith('alpha');
  });
});
