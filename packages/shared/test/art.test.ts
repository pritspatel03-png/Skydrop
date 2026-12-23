import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  artHeight,
  drawings,
  icons,
  viewScale,
  withoutVectorEffect,
  type ArtName,
} from '../src/art';

describe('art', () => {
  it('has every drawing and icon', () => {
    expect(Object.keys(drawings)).toHaveLength(109);
    expect(Object.keys(icons)).toHaveLength(93);
  });

  it('gives every drawing a usable height', () => {
    for (const name of Object.keys(drawings) as ArtName[])
      expect(artHeight(name, 100)).toBeGreaterThan(0);
  });

  it('keeps outlines the same width on screen without vector-effect', () => {
    const xml =
      '<svg><g transform="scale(0.5)"><path vector-effect="non-scaling-stroke" stroke-width="2" stroke-dasharray="4 6"/></g><path vector-effect="non-scaling-stroke" stroke-width="2"/></svg>';
    expect(withoutVectorEffect(xml, 2)).toBe(
      '<svg><g transform="scale(0.5)"><path stroke-width="2" stroke-dasharray="4 6"/></g><path stroke-width="1"/></svg>',
    );
    for (const name of Object.keys(drawings) as ArtName[])
      expect(withoutVectorEffect(drawings[name], 1)).not.toContain('non-scaling-stroke');
  });

  it('computes the drawn scale for both fit modes', () => {
    expect(viewScale('<svg viewBox="0 0 100 50">', 200, 200, 'meet')).toBe(2);
    expect(viewScale('<svg viewBox="0 0 100 50">', 200, 200, 'slice')).toBe(4);
  });

  // design-assets is not committed; compare only where it is present.
  const src = new URL('../../../design-assets/', import.meta.url);
  let present = true;
  try {
    readdirSync(src);
  } catch {
    present = false;
  }
  it.skipIf(!present)('keeps the SVG text unchanged', () => {
    for (const [kind, map] of Object.entries({ drawings, icons }))
      for (const [name, xml] of Object.entries(map))
        expect(xml).toBe(readFileSync(new URL(`${kind}/svg/${name}.svg`, src), 'utf8').trim());
  });
});
