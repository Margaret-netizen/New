import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Text } from './AppText';
import { colors } from '../../theme/colors';

interface BadgeProps {
  label: string;
  variant?: 'green' | 'amber' | 'neutral' | 'sage' | 'online';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'sage',
  size = 'sm',
  style,
}) => {
  const getBadgeStyle = () => {
    switch (variant) {
      case 'online':
        return {
          bg: '#ECFDF5',
          text: '#065F46',
          dot: '#10B981',
        };
      case 'green':
        return {
          bg: '#EAF5EC',
          text: colors.primary,
          dot: undefined,
        };
      case 'amber':
        return {
          bg: '#FEF3C7',
          text: '#B45309',
          dot: undefined,
        };
      case 'neutral':
        return {
          bg: '#F3F4F6',
          text: '#4B5563',
          dot: undefined,
        };
      case 'sage':
      default:
        return {
          bg: colors.sageLight,
          text: colors.primary,
          dot: undefined,
        };
    }
  };

  const current = getBadgeStyle();
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: current.bg,
          paddingVertical: isSmall ? 3 : 5,
          paddingHorizontal: isSmall ? 8 : 12,
        },
        style,
      ]}
    >
      {current.dot && <View style={[styles.dot, { backgroundColor: current.dot }]} />}
      <Text
        style={[
          styles.badgeText,
          {
            color: current.text,
            fontSize: isSmall ? 11 : 12,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  badgeText: {
    fontWeight: '600',
  },
});
