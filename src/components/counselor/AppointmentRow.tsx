import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Text } from '../common/AppText';
import { colors } from '../../theme/colors';
import { Appointment } from '../../types';
import { Badge } from '../common/Badge';
import { Feather } from '@expo/vector-icons';

interface AppointmentRowProps {
  appointment: Appointment;
  onPressAction?: () => void;
  onConfirm?: () => void;
  onComplete?: () => void;
  onCancel?: () => void;
}

export const AppointmentRow: React.FC<AppointmentRowProps> = ({
  appointment,
  onPressAction,
  onConfirm,
  onComplete,
  onCancel,
}) => {
  const getModeIcon = () => {
    switch (appointment.mode) {
      case 'video':
        return <Feather name="video" size={13} color={colors.primary} />;
      case 'audio':
        return <Feather name="phone" size={13} color={colors.primary} />;
      case 'chat':
      default:
        return <Feather name="message-square" size={13} color={colors.primary} />;
    }
  };

  const getBadgeProps = (): { label: string; variant: 'online' | 'amber' | 'green' | 'neutral' } => {
    switch (appointment.status) {
      case 'confirmed':
        return { label: 'Confirmed', variant: 'online' };
      case 'completed':
        return { label: 'Completed', variant: 'green' };
      case 'cancelled':
        return { label: 'Cancelled', variant: 'neutral' };
      case 'pending':
      default:
        return { label: 'Pending', variant: 'amber' };
    }
  };

  const badge = getBadgeProps();

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.timeBlock}>
          <Text style={styles.timeText}>{appointment.time}</Text>
          <Text style={styles.dateText}>{appointment.date}</Text>
        </View>

        <View style={styles.clientBlock}>
          {appointment.clientAvatar ? (
            <Image source={{ uri: appointment.clientAvatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.fallbackText}>{appointment.clientName.charAt(0)}</Text>
            </View>
          )}
          <View style={styles.nameGroup}>
            <Text style={styles.clientName}>{appointment.clientName}</Text>
            <View style={styles.modeRow}>
              {getModeIcon()}
              <Text style={styles.modeLabel}>
                {appointment.mode.charAt(0).toUpperCase() + appointment.mode.slice(1)} • {appointment.duration}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statusBlock}>
          <Badge label={badge.label} variant={badge.variant} />
          {onPressAction && appointment.status !== 'cancelled' && (
            <TouchableOpacity onPress={onPressAction} style={styles.joinMiniBtn}>
              <Text style={styles.joinMiniText}>Open</Text>
              <Feather name="chevron-right" size={14} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {(onConfirm || onComplete || onCancel) && (
        <View style={styles.actionsBar}>
          {onConfirm && appointment.status === 'pending' && (
            <TouchableOpacity onPress={onConfirm} style={styles.confirmBtn}>
              <Feather name="check" size={12} color="#FFFFFF" />
              <Text style={styles.confirmBtnText}>Confirm</Text>
            </TouchableOpacity>
          )}
          {onComplete && (appointment.status === 'confirmed' || appointment.status === 'pending') && (
            <TouchableOpacity onPress={onComplete} style={styles.secondaryBtn}>
              <Feather name="check-circle" size={12} color={colors.primary} />
              <Text style={styles.secondaryBtnText}>Mark Completed</Text>
            </TouchableOpacity>
          )}
          {onCancel && appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
            <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
              <Feather name="x" size={12} color={colors.danger} />
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8EEE9',
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeBlock: {
    minWidth: 74,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primary,
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  clientBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 160,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,
  },
  avatarFallback: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.sageLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  fallbackText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  nameGroup: {
    flex: 1,
  },
  clientName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  modeLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  statusBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  joinMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.primaryGhost,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  joinMiniText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.primary,
  },
  actionsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F2',
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  confirmBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryGhost,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  secondaryBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.primary,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.dangerLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  cancelBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.danger,
  },
});
