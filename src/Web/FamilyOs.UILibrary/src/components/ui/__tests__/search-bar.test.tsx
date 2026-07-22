import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from '../search-bar';

describe('SearchBar', () => {
  it('renders a search role form with the placeholder', () => {
    render(<SearchBar placeholder="Search players" />);
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search players')).toBeInTheDocument();
  });

  it('labels the input through the sr-only label', () => {
    render(<SearchBar label="Find a player" />);
    expect(screen.getByLabelText('Find a player')).toBeInTheDocument();
  });

  it('fires onChange with the typed value', async () => {
    const onChange = vi.fn();
    render(<SearchBar onChange={onChange} />);

    await userEvent.type(screen.getByRole('searchbox'), 'asmon');

    expect(onChange).toHaveBeenLastCalledWith('asmon');
  });

  it('fires onSubmit with the trimmed value on submit', async () => {
    const onSubmit = vi.fn();
    render(<SearchBar onSubmit={onSubmit} submitLabel="Go" />);

    await userEvent.type(screen.getByRole('searchbox'), 'asmon  ');
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));

    expect(onSubmit).toHaveBeenCalledWith('asmon');
  });

  it('applies the compact variant height class', () => {
    render(<SearchBar variant="compact" />);
    expect(screen.getByRole('search').className).toMatch(/h-9/);
  });
});
