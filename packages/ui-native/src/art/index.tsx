import { useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import {
  artHeight,
  drawings,
  icons,
  viewScale,
  withoutVectorEffect,
  type ArtName,
  type IconName,
} from '@skydrop/shared/art';
import { theme } from '../theme';

// Decorative unless a label is given.
function Frame({ label, children }: { label?: string; children: ReactNode }) {
  return label ? (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      {children}
    </View>
  ) : (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {children}
    </View>
  );
}

/** Any design SVG in a width×height box, safe on Android. */
export function Scene({
  xml,
  width,
  height,
  fit = 'meet',
  label,
}: {
  xml: string;
  width: number;
  height: number;
  fit?: 'meet' | 'slice';
  label?: string;
}) {
  const safe = useMemo(
    () => withoutVectorEffect(xml, viewScale(xml, width, height, fit)),
    [xml, width, height, fit],
  );
  return (
    <Frame label={label}>
      <SvgXml
        xml={safe}
        width={width}
        height={height}
        preserveAspectRatio={`xMidYMid ${fit}`}
      />
    </Frame>
  );
}

export function Art({ name, width, label }: { name: ArtName; width: number; label?: string }) {
  return (
    <Scene xml={drawings[name]} width={width} height={artHeight(name, width)} label={label} />
  );
}

export function Icon({
  name,
  size = 24,
  color = theme.colors.ink,
  label,
}: {
  name: IconName;
  size?: number;
  color?: string;
  label?: string;
}) {
  return (
    <Frame label={label}>
      <SvgXml xml={icons[name]} width={size} height={size} color={color} />
    </Frame>
  );
}
