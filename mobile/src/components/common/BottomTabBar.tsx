import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Text } from './AppText';
import { Feather } from '@expo/vector-icons';
import { colors, shadows } from '../../theme/colors';

export interface BottomTabItem {
  id: string;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}

interface BottomTabBarProps {
  items: BottomTabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ items, activeId, onChange }) => {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <TouchableOpacity
            key={item.id}
            onPress={() => onChange(item.id)}
            style={styles.tab}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Feather name={item.icon} size={18} color={isActive ? colors.primary : colors.textMuted} />
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 8,
    ...shadows.lg,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  iconWrap: {
    width: 40,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primaryGhost,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
});
