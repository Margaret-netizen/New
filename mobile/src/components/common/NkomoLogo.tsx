import React from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import { Text } from './AppText';
import { colors } from '../../theme/colors';

interface NkomoLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
  showText?: boolean;
}

export const NkomoLogo: React.FC<NkomoLogoProps> = ({
  size = 'md',
  variant = 'dark',
  showText = true,
}) => {
  const isLight = variant === 'light';
  const iconColor = isLight ? '#FFFFFF' : colors.primary;
  const textColor = isLight ? '#FFFFFF' : colors.primary;

  const getDimension = () => {
    switch (size) {
      case 'sm':
        return { leafSize: 7, fontSize: 18, gap: 8 };
      case 'lg':
        return { leafSize: 14, fontSize: 32, gap: 14 };
      default:
        return { leafSize: 10, fontSize: 24, gap: 10 };
    }
  };

  const dim = getDimension();

  return (
    <View style={[styles.container, { gap: dim.gap }]}>
      {/* 4-leaf clover / organic petals */}
      <View style={styles.iconWrapper}>
        <View style={styles.petalRow}>
          <View
            style={[
              styles.petal,
              {
                width: dim.leafSize,
                height: dim.leafSize,
                backgroundColor: isLight ? '#A7F3D0' : colors.primary,
                borderTopLeftRadius: dim.leafSize,
                borderBottomRightRadius: dim.leafSize,
              },
            ]}
          />
          <View
            style={[
              styles.petal,
              {
                width: dim.leafSize,
                height: dim.leafSize,
                backgroundColor: isLight ? '#FFFFFF' : '#10B981',
                borderTopRightRadius: dim.leafSize,
                borderBottomLeftRadius: dim.leafSize,
              },
            ]}
          />
        </View>
        <View style={styles.petalRow}>
          <View
            style={[
              styles.petal,
              {
                width: dim.leafSize,
                height: dim.leafSize,
                backgroundColor: isLight ? '#FFFFFF' : '#10B981',
                borderBottomLeftRadius: dim.leafSize,
                borderTopRightRadius: dim.leafSize,
              },
            ]}
          />
          <View
            style={[
              styles.petal,
              {
                width: dim.leafSize,
                height: dim.leafSize,
                backgroundColor: isLight ? '#A7F3D0' : colors.primary,
                borderBottomRightRadius: dim.leafSize,
                borderTopLeftRadius: dim.leafSize,
              },
            ]}
          />
        </View>
      </View>

      {showText && (
        <Text style={[styles.logoText, { fontSize: dim.fontSize, color: textColor }]}>
          Nkomo
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  petalRow: {
    flexDirection: 'row',
    gap: 2,
    marginVertical: 1,
  },
  petal: {
    opacity: 0.95,
  },
  logoText: {
    fontWeight: '600',
    letterSpacing: -0.5,
  },
});
