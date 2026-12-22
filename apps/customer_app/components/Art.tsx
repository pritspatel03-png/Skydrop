import { SvgXml } from 'react-native-svg';
import { ART, type ArtName } from './artSvg';

export function Art({ name, size }: { name: ArtName; size: number }) {
  return <SvgXml xml={ART[name]} width={size} height={size} accessible={false} />;
}
