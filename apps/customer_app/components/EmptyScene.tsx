import { Image, Text, View } from 'react-native';
import { Button, theme } from '@skydrop/ui-native';
import { SCENES, type SceneName } from './scenes';

/** Drawn empty state: picture, what is missing, what to do next. The art has dark outlines, so it sits on a sand tile. */
export function EmptyScene({ scene, title, body, actionLabel, onAction }: {
  scene: SceneName; title: string; body?: string; actionLabel?: string; onAction?: () => void;
}) {
  return (
    <View accessibilityRole="summary" style={{ alignItems: 'center', gap: 8, paddingVertical: 32, paddingHorizontal: 20 }}>
      <View style={{ width: 168, height: 168, borderRadius: theme.radius.card, backgroundColor: theme.colors.sand, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={SCENES[scene]} style={{ width: 132, height: 132 }} accessible={false} />
      </View>
      <Text style={{ marginTop: 8, fontFamily: theme.fonts.heading, fontSize: 21, lineHeight: 27, fontWeight: '700', color: theme.colors.text, textAlign: 'center' }}>{title}</Text>
      {body ? <Text style={{ fontSize: 15, lineHeight: 22, color: theme.colors.muted, textAlign: 'center', maxWidth: 300 }}>{body}</Text> : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="secondary" /> : null}
    </View>
  );
}
