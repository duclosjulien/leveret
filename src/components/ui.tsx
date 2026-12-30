import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, type PressableProps, type StyleProp, StyleSheet, Text, type TextProps, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { type IconName, ICONS } from '@/lib/icons';
import { C, FONT } from '@/lib/theme';

type TProps = TextProps & { size?: number; weight?: keyof typeof FONT; color?: string };

export function T({ size = 16, weight = 400, color = C.ink, style, ...rest }: TProps) {
  return <Text {...rest} style={[{ fontFamily: FONT[weight], fontSize: size, color }, style]} />;
}

export function FoodIcon({ icon, size }: { icon: IconName; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {(ICONS[icon] ?? ICONS.plate).map((p, i) => <Path key={i} d={p.d} fill={p.fill} />)}
    </Svg>
  );
}

export function FoodTile({ icon, tint, size }: { icon: IconName; tint: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size * 0.31, backgroundColor: tint }]}>
      <FoodIcon icon={icon} size={size * 0.74} />
    </View>
  );
}

const GLYPHS = {
  check: 'M5 12.5l5 5 9-11',
  plus: 'M12 4v16M4 12h16',
  minus: 'M5 12h14',
  star: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z',
  pencil: 'M4 20l1-5L16 4l4 4L9 19z',
};

export function Glyph({ name, size = 22, color = C.ink, fill = 'none', width = 2 }: { name: keyof typeof GLYPHS; size?: number; color?: string; fill?: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={GLYPHS[name]} stroke={color} strokeWidth={width} fill={fill} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Tap({ style, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" {...rest} style={({ pressed }) => [style, pressed && { opacity: 0.6 }]} />;
}

export function Button({ label, onPress, bg = C.ink, color = C.white, style }: { label: string; onPress: () => void; bg?: string; color?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Tap onPress={onPress} style={[styles.center, { height: 52, borderRadius: 26, backgroundColor: bg }, style]}>
      <T weight={700} color={color} maxFontSizeMultiplier={1.4}>{label}</T>
    </Tap>
  );
}

export function RoundButton({ name, label, onPress, bg = C.button }: { name: 'plus' | 'minus'; label: string; onPress: () => void; bg?: string }) {
  return (
    <Tap accessibilityLabel={label} onPress={onPress} style={[styles.center, { width: 44, height: 44, borderRadius: 22, backgroundColor: bg }]}>
      <Glyph name={name} size={18} width={3} />
    </Tap>
  );
}

/** Title row and safe areas shared by every sheet. */
export function Sheet({ title, close = 'Terminé', children, footer }: { title: string; close?: string; children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.white, paddingTop: Platform.OS === 'ios' ? 18 : insets.top + 12 }}>
      <View style={styles.header}>
        <T accessibilityRole="header" weight="title" size={26}>{title}</T>
        <Tap onPress={() => router.back()} style={[styles.center, { height: 44, paddingLeft: 16 }]}>
          <T weight={600} color={C.link}>{close}</T>
        </Tap>
      </View>
      <View style={{ flex: 1 }}>{children}</View>
      {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View> : null}
    </View>
  );
}

export const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 6 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white },
  divider: { borderBottomWidth: 1, borderBottomColor: C.line },
  input: { height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.field, color: C.ink, fontFamily: FONT[500], fontSize: 16 },
});
