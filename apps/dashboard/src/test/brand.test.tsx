import { describe, it, expect } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { Logo } from '../components/Logo';
import { DroneLoader } from '../motion/DroneLoader';
import { setMotionPref } from '../motion';

const root = process.cwd(); // apps/dashboard when run via the workspace script
const pub = (f: string) => resolve(root, 'public', f);

// PNG width/height from the IHDR chunk.
function pngSize(file: string): [number, number] {
  const b = readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe('BRAND-01 <Logo>', () => {
  it('renders a brand-logo image for a lockup', () => {
    render(<Logo variant="horizontal" tone="dark" size={60} />);
    const img = screen.getByTestId ? screen.getByTestId('brand-logo') : screen.getByRole('img');
    expect(img.getAttribute('src')).toContain('horizontal');
    cleanup();
  });

  it('collapses any lockup to the mark below 40px', () => {
    render(<Logo variant="stacked" tone="light" size={24} />);
    expect(screen.getByTestId('brand-logo').getAttribute('src')).toContain('mark');
    cleanup();
  });
});

describe('BRAND-01 B-M1 DroneLoader', () => {
  it('spins the rotors by default', () => {
    setMotionPref('on');
    const { container } = render(<DroneLoader />);
    expect(screen.getByTestId('drone-loader')).toBeInTheDocument();
    expect(container.querySelector('.b-rotor')).not.toBeNull();
    cleanup();
  });

  it('renders a static loader with reduced motion', () => {
    setMotionPref('reduced');
    const { container } = render(<DroneLoader />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(container.querySelector('.b-rotor')).toBeNull();
    cleanup();
    setMotionPref('system');
  });
});

describe('BRAND-01 icon assets', () => {
  it('index.html links the favicon, manifest and theme-color', () => {
    const html = readFileSync(resolve(root, 'index.html'), 'utf8');
    expect(html).toContain('/favicon.svg');
    expect(html).toContain('/manifest.webmanifest');
    expect(html).toContain('/apple-touch-icon.png');
    expect(html).toContain('theme-color');
  });

  it('every public icon exists with the right PNG size', () => {
    for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'manifest.webmanifest', 'sidebar-logo.svg']) {
      expect(existsSync(pub(f)), f).toBe(true);
    }
    expect(pngSize(pub('icon-192.png'))).toEqual([192, 192]);
    expect(pngSize(pub('icon-512.png'))).toEqual([512, 512]);
    expect(pngSize(pub('icon-maskable-512.png'))).toEqual([512, 512]);
  });

  it('manifest parses and lists the PWA icons', () => {
    const m = JSON.parse(readFileSync(pub('manifest.webmanifest'), 'utf8'));
    expect(m.icons.map((i: { sizes: string }) => i.sizes)).toContain('512x512');
  });
});

describe('BRAND-01 motion registry', () => {
  it('registers B-M1 (done) through B-M4', () => {
    const reg = JSON.parse(readFileSync(resolve(root, '../../docs/motion/registry.json'), 'utf8'));
    const by = Object.fromEntries(reg.map((e: { id: string; status: string }) => [e.id, e.status]));
    expect(by['B-M1']).toBe('done');
    for (const id of ['B-M2', 'B-M3', 'B-M4']) expect(by[id]).toBeDefined();
  });
});
