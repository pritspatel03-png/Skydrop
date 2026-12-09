import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// maplibre-gl needs WebGL, which jsdom lacks. Stub it for layout tests.
vi.mock('maplibre-gl', () => ({
  default: { Map: class { remove() {} } },
}));
vi.mock('maplibre-gl/dist/maplibre-gl.css', () => ({}));
