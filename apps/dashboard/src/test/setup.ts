import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom has no matchMedia; motion helpers (useReducedMotion) call it.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

// maplibre-gl needs WebGL, which jsdom lacks. Stub it for layout tests.
vi.mock('maplibre-gl', () => {
  class FakeMap {
    on() {}
    once() {}
    off() {}
    addSource() {}
    addLayer() {}
    getSource() {
      return { setData() {} };
    }
    getCanvas() {
      return { style: {} };
    }
    remove() {}
  }
  return { default: { Map: FakeMap } };
});
vi.mock('maplibre-gl/dist/maplibre-gl.css', () => ({}));
