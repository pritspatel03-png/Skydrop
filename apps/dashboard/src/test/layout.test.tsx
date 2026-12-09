import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../App';
import { navItems } from '../nav';

describe('dashboard layout', () => {
  it('renders the sidebar with every nav link', () => {
    render(<App />);
    for (const item of navItems) {
      expect(screen.getByRole('link', { name: item.label })).toBeInTheDocument();
    }
  });

  it('shows the live map on the home route', () => {
    render(<App />);
    expect(screen.getByTestId('live-map')).toBeInTheDocument();
  });
});
