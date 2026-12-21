import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import { Sidebar } from '../components/Sidebar';
import { navItems } from '../nav';
import { useAuth } from '../lib/auth';

describe('dashboard auth gate', () => {
  beforeEach(() => {
    useAuth.setState({ user: null, ready: true, hubId: null });
  });

  it('redirects to login when signed out', async () => {
    render(<App />);
    expect(await screen.findByTestId('brand-logo')).toBeInTheDocument();
    expect(screen.getByText('Send code')).toBeInTheDocument();
  });
});

describe('sidebar', () => {
  it('has a link for every nav item', () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );
    const toggle = screen.getByRole('button', { name: 'Expand sidebar' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(toggle, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('link', { name: 'Orders' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    for (const item of navItems) {
      expect(screen.getByRole('link', { name: item.label })).toBeInTheDocument();
    }
  });
});
