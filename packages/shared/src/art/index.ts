import { drawings, icons } from './svg';

export { drawings, icons };
export * from './stroke';
export type ArtName = keyof typeof drawings;
export type IconName = keyof typeof icons;

/** Height of a drawing shown `width` wide, from its viewBox. */
export function artHeight(name: ArtName, width: number): number {
  const [, , w, h] = /viewBox="([^"]+)"/.exec(drawings[name])![1]!.split(/\s+/).map(Number);
  return (width * h!) / w!;
}
