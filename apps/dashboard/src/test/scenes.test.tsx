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

describe('drawing colours', () => {
  it('every colour in the shipped drawings is a theme token', async () => {
    const tokens = (await import('../../../../packages/shared/src/theme/tokens.json')).default;
    const allowed = new Set(
      JSON.stringify(tokens).match(/#[0-9A-Fa-f]{6}\b/g)!.map((h) => h.toUpperCase()),
    );
    const svgs = import.meta.glob('../assets/scenes/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
    expect(Object.keys(svgs)).toHaveLength(13);
    for (const [file, svg] of Object.entries(svgs)) {
      for (const hex of svg.match(/#[0-9A-Fa-f]{3,8}\b/g) ?? []) {
        expect(allowed.has(hex.toUpperCase()), `${file} uses ${hex}`).toBe(true);
      }
    }
  });
});
