import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar, type SidebarSection } from '../sidebar';

const sections: SidebarSection[] = [
  {
    title: 'Main',
    items: [
      { id: 'home', label: 'Home', icon: <span data-testid="icon-home">H</span>, href: '#home' },
      { id: 'runs', label: 'Runs', icon: <span>R</span>, href: '#runs', badge: 3, isActive: true },
    ],
  },
  {
    title: 'Settings',
    items: [{ id: 'prefs', label: 'Preferences', icon: <span>P</span> }],
  },
];

describe('Sidebar', () => {
  it('renders every section and item', () => {
    render(<Sidebar sections={sections} />);
    expect(screen.getByText('Main')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Runs')).toBeInTheDocument();
    expect(screen.getByText('Preferences')).toBeInTheDocument();
  });

  it('renders the badge next to its item', () => {
    render(<Sidebar sections={sections} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('fires onClick for an item without href', async () => {
    const onClick = vi.fn();
    render(
      <Sidebar
        sections={[
          { items: [{ id: 'x', label: 'X', icon: <span>x</span>, onClick }] },
        ]}
      />,
    );
    await userEvent.click(screen.getByText('X'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders a Toggle button when onToggleCollapse is provided', async () => {
    const onToggleCollapse = vi.fn();
    render(<Sidebar sections={sections} onToggleCollapse={onToggleCollapse} />);
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(onToggleCollapse).toHaveBeenCalledOnce();
  });

  it('hides section titles and labels when collapsed', () => {
    render(<Sidebar sections={sections} collapsed />);
    expect(screen.queryByText('Main')).not.toBeInTheDocument();
    expect(screen.queryByText('Home')).not.toBeInTheDocument();
  });

  it('renders the user block with name and role', () => {
    render(
      <Sidebar
        sections={sections}
        user={{ name: 'Loroy', role: 'Resto Druid' }}
      />,
    );
    expect(screen.getByText('Loroy')).toBeInTheDocument();
    expect(screen.getByText('Resto Druid')).toBeInTheDocument();
  });
});
