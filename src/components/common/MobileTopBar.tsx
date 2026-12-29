import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { Text } from './AppText';
import { NkomoLogo } from './NkomoLogo';
import { colors, shadows } from '../../theme/colors';

interface MobileTopBarProps {
  avatarUrl?: string;
  name: string;
  onPressProfile: () => void;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({ avatarUrl, name, onPressProfile }) => {
  return (
    <View style={styles.container}>
      <NkomoLogo size="sm" variant="dark" />
      <TouchableOpacity onPress={onPressProfile} style={styles.userPill} activeOpacity={0.8}>
        <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryGhost,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    maxWidth: 160,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  name: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.primary,
    flexShrink: 1,
  },
});
