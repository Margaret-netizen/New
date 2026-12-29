import React from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import { Text } from '../common/AppText';
import { colors } from '../../theme/colors';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{label}</Text>
        {icon && <View style={styles.iconBox}>{icon}</View>}
      </View>
      <Text style={styles.value}>{value}</Text>
      {subtext && <Text style={styles.subtext}>{subtext}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6EBE7',
    flex: 1,
    minWidth: 140,
    shadowColor: '#0F4C3A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  iconBox: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: colors.sageLight,
  },
  value: {
    fontSize: 24,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  subtext: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },
});
