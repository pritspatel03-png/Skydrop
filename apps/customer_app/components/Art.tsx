import { Scene } from '@skydrop/ui-native/src/art';
import { ART, type ArtName } from './artSvg';

export function Art({ name, size }: { name: ArtName; size: number }) {
  return <Scene xml={ART[name]} width={size} height={size} />;
}
