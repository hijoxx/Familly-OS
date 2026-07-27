import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginBlock } from '../login-block';

describe('LoginBlock', () => {
  it('renders default title, description, email + password fields and submit button', () => {
    render(<LoginBlock />);

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByText('Sign in to your account to continue.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('fires onSubmit with the typed email, password and remember flag', async () => {
    const onSubmit = vi.fn();
    render(<LoginBlock onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 's3cret!');
    await userEvent.click(screen.getByLabelText('Remember me on this device'));
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'jane@example.com',
      password: 's3cret!',
      remember: true,
    });
  });

  it('renders OAuth provider buttons and triggers their onClick', async () => {
    const onClick = vi.fn();
    render(
      <LoginBlock
        oauthProviders={[{ id: 'google', label: 'Continue with Google', onClick }]}
      />,
    );

    const oauth = screen.getByRole('button', { name: /Continue with Google/i });
    expect(oauth).toBeInTheDocument();
    await userEvent.click(oauth);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('merges a custom className on the root', () => {
    const { container } = render(<LoginBlock className="custom-login" />);
    expect(container.firstChild).toHaveClass('custom-login');
  });
});
