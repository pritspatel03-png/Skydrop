import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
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
    for (const item of navItems) {
      expect(screen.getByRole('link', { name: item.label })).toBeInTheDocument();
    }
  });
});
