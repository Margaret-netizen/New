import React from 'react';
import { Text as RNText, TextProps, StyleSheet, TextStyle } from 'react-native';

const FONT_FAMILY_BY_WEIGHT: Record<string, string> = {
  '400': 'PlusJakartaSans_400Regular',
  normal: 'PlusJakartaSans_400Regular',
  '500': 'PlusJakartaSans_500Medium',
  '600': 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_600SemiBold',
};

export const Text = React.forwardRef<RNText, TextProps>(({ style, ...rest }, ref) => {
  const flat = (StyleSheet.flatten(style) || {}) as TextStyle;
  const weightKey = String(flat.fontWeight ?? '400');
  const fontFamily = FONT_FAMILY_BY_WEIGHT[weightKey] || FONT_FAMILY_BY_WEIGHT['400'];

  return <RNText ref={ref} style={[{ fontFamily }, style]} {...rest} />;
});

Text.displayName = 'Text';
