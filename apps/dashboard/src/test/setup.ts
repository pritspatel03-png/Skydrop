import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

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
