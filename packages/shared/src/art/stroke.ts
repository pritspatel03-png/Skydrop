// Product of the scales in one SVG transform list: sqrt(|det|) for matrix(), |x·y| for scale().
function scaleOf(transform: string): number {
  let k = 1;
  for (const [, fn, args] of transform.matchAll(/(matrix|scale)\(([^)]*)\)/g)) {
    const [a, b = a, c, d] = args!
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    k *= Math.sqrt(Math.abs(fn === 'scale' ? a! * b! : a! * d! - b! * c!));
  }
  return k;
}

/**
 * react-native-svg on Android displaces transformed shapes that use
 * vector-effect="non-scaling-stroke". Same look without it: divide the stroke by
 * the scale the shape is actually drawn at. `viewScale` = shown size / viewBox size.
 */
export function withoutVectorEffect(xml: string, viewScale: number): string {
  const stack = [viewScale];
  return xml.replace(/<(\/?)[a-zA-Z][^>]*?(\/?)>/g, (tag, closing: string, selfClosing: string) => {
    if (closing) {
      stack.pop();
      return tag;
    }
    const k = stack[stack.length - 1]! * scaleOf(/\stransform="([^"]*)"/.exec(tag)?.[1] ?? '');
    if (!selfClosing) stack.push(k);
    if (!tag.includes(' vector-effect="non-scaling-stroke"')) return tag;
    return tag
      .replace(' vector-effect="non-scaling-stroke"', '')
      .replace(
        /\s(stroke-width|stroke-dasharray)="([^"]*)"/g,
        (_, attr: string, value: string) =>
          ` ${attr}="${value.replace(/[\d.]+/g, (n) => String(+(Number(n) / k).toFixed(3)))}"`,
      );
  });
}

/** Scale at which an SVG's viewBox is drawn in a width×height box (`slice` covers, `meet` fits). */
export function viewScale(xml: string, width: number, height: number, fit: 'meet' | 'slice'): number {
  const [, , w, h] = /viewBox="([^"]+)"/.exec(xml)![1]!.split(/\s+/).map(Number);
  return (fit === 'slice' ? Math.max : Math.min)(width / w!, height / h!);
}
