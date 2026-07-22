import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NotificationList, type NotificationItem } from '../notification-list';

const items: NotificationItem[] = [
  { id: '1', title: 'Log uploaded', description: 'Halls of Atonement +15' },
  { id: '2', title: 'New patch available', description: '10.2.7 hotfix' },
];

describe('NotificationList', () => {
  it('renders each notification title and description', () => {
    render(<NotificationList items={items} />);
    expect(screen.getByText('Log uploaded')).toBeInTheDocument();
    expect(screen.getByText('Halls of Atonement +15')).toBeInTheDocument();
    expect(screen.getByText('New patch available')).toBeInTheDocument();
  });

  it('renders an empty list when there are no items', () => {
    const { container } = render(<NotificationList items={[]} />);
    const list = container.querySelector('ul')!;
    expect(list).toBeInTheDocument();
    expect(list.querySelectorAll('li')).toHaveLength(0);
  });

  it('exposes the list with an aria-live polite region', () => {
    render(<NotificationList items={items} />);
    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('aria-live', 'polite');
  });

  it('renders the per-item actions slot', () => {
    const withActions: NotificationItem[] = [
      {
        id: '1',
        title: 'Upload',
        actions: <button type="button">Open</button>,
      },
    ];
    render(<NotificationList items={withActions} />);
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
  });
});
