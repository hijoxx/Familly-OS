import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Card } from '../card';

describe('Card', () => {
  it('renders its body', () => {
    render(<Card>Body content</Card>);
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('renders title + subtitle in the header', () => {
    render(
      <Card title="Title" subtitle="Subtitle">
        Body
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('Subtitle')).toBeInTheDocument();
  });

  it('lets a custom header override the title/subtitle pair', () => {
    render(
      <Card header={<div>Custom header</div>} title="Should not show">
        Body
      </Card>,
    );
    expect(screen.getByText('Custom header')).toBeInTheDocument();
    expect(screen.queryByText('Should not show')).not.toBeInTheDocument();
  });

  it('renders the footer when provided', () => {
    render(<Card footer={<div>Footer</div>}>Body</Card>);
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('renders as a button and triggers onClick when onClick is provided', async () => {
    const onClick = vi.fn();
    render(
      <Card onClick={onClick} title="t">
        Body
      </Card>,
    );

    const card = screen.getByRole('button');
    await userEvent.click(card);

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders as a non-interactive div without onClick', () => {
    render(<Card title="t">Body</Card>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
