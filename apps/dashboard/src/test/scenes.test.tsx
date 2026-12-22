import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Empty } from '../components/Scene';
import { DarkEmptyState } from '../components/insights/banners';

describe('drawn empty states', () => {
  it('shows the drawing, what is missing and what to do', () => {
    const { container } = render(<Empty scene="strip" title="No prescriptions" body="Uploads show here." />);
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByText('No prescriptions')).toBeTruthy();
    expect(screen.getByText('Uploads show here.')).toBeTruthy();
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toMatch(/strip.*\.svg/);
    expect(img?.getAttribute('alt')).toBe('');
  });

  it('the shared dark empty state draws a picture, not a grey circle', () => {
    const { container } = render(<DarkEmptyState title="Could not load" body="Try again." />);
    expect(container.querySelector('img')).toBeTruthy();
  });
});
