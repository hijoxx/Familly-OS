import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Navbar, NavItem } from '../navbar';

describe('Navbar', () => {
  it('renders the nav landmark with brand, children, and actions', () => {
    render(
      <Navbar brand={<span>FamilyOs</span>} actions={<button type="button">Profile</button>}>
        <NavItem href="/runs">Runs</NavItem>
        <NavItem href="/groupes" active>
          Groupes
        </NavItem>
      </Navbar>,
    );
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByText('FamilyOs')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Runs' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Profile' })).toBeInTheDocument();
  });

  it('marks the active item with aria-current=page', () => {
    render(
      <Navbar>
        <NavItem href="/a">A</NavItem>
        <NavItem href="/b" active>
          B
        </NavItem>
      </Navbar>,
    );
    expect(screen.getByRole('link', { name: 'A' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'B' })).toHaveAttribute('aria-current', 'page');
  });

  it('renders a NavItem without href as a button and fires onClick', async () => {
    const onClick = vi.fn();
    render(
      <Navbar>
        <NavItem onClick={onClick}>Logout</NavItem>
      </Navbar>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('applies the dark variant background class', () => {
    render(<Navbar variant="dark">x</Navbar>);
    expect(screen.getByRole('navigation').className).toContain('bg-foreground');
  });

  it('exposes Navbar.Item as a compound subcomponent', () => {
    expect(Navbar.Item).toBe(NavItem);
  });
});
